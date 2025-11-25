import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';

const UserProgressContext = createContext();

const DEFAULT_PROGRESS = {
  points: 0,
  streak: 0,
  unlockedLevels: ['1'],
  answered: {},
  lessonStats: {},
};

export function UserProgressProvider({ children }) {
  const { user, saveProgress } = useAuth();
  const [points, setPoints] = useState(DEFAULT_PROGRESS.points);
  const [streak, setStreak] = useState(DEFAULT_PROGRESS.streak);
  const [unlockedLevels, setUnlockedLevels] = useState([...DEFAULT_PROGRESS.unlockedLevels]);
  const [answered, setAnswered] = useState({});
  const [lessonStats, setLessonStats] = useState({});
  const [currentLessonId, setCurrentLessonId] = useState(null);
  const skipNextSave = useRef(false);
  const lastPersisted = useRef('');
  const skipNextPersistRef = useRef(false);

  useEffect(() => {
    if (user?.progress) {
      setPoints(user.progress.points ?? DEFAULT_PROGRESS.points);
      setStreak(user.progress.streak ?? DEFAULT_PROGRESS.streak);
      setUnlockedLevels(
        user.progress.unlockedLevels
          ? [...user.progress.unlockedLevels]
          : [...DEFAULT_PROGRESS.unlockedLevels]
      );
      const normalizedAnswered = {};
      Object.entries(user.progress.answered ?? {}).forEach(([key, value]) => {
        if (value && typeof value === 'object' && 'correct' in value) {
          normalizedAnswered[key] = {
            correct: Boolean(value.correct),
            answer: value.answer,
          };
        } else {
          normalizedAnswered[key] = { correct: Boolean(value), answer: undefined };
        }
      });
      const normalizedStats = {};
      Object.entries(user.progress.lessonStats ?? {}).forEach(([lessonId, stats]) => {
        if (stats && typeof stats === 'object') {
          normalizedStats[lessonId] = {
            correct: Number(stats.correct ?? 0),
            incorrect: Number(stats.incorrect ?? 0),
            completed: Number(stats.completed ?? 0),
          };
        }
      });
      setAnswered(normalizedAnswered);
      setLessonStats(normalizedStats);
      skipNextSave.current = true;
      lastPersisted.current = JSON.stringify({
        points: user.progress.points ?? DEFAULT_PROGRESS.points,
        streak: user.progress.streak ?? DEFAULT_PROGRESS.streak,
        unlockedLevels: user.progress.unlockedLevels
          ? [...user.progress.unlockedLevels]
          : [...DEFAULT_PROGRESS.unlockedLevels],
        answered: normalizedAnswered,
        lessonStats: normalizedStats,
      });
    } else {
      setPoints(DEFAULT_PROGRESS.points);
      setStreak(DEFAULT_PROGRESS.streak);
      setUnlockedLevels([...DEFAULT_PROGRESS.unlockedLevels]);
      setAnswered({});
      setLessonStats({});
      skipNextSave.current = true;
      lastPersisted.current = JSON.stringify({
        points: DEFAULT_PROGRESS.points,
        streak: DEFAULT_PROGRESS.streak,
        unlockedLevels: [...DEFAULT_PROGRESS.unlockedLevels],
        answered: {},
        lessonStats: {},
      });
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (skipNextSave.current || skipNextPersistRef.current) {
      skipNextSave.current = false;
      skipNextPersistRef.current = false;
      return;
    }
    const snapshot = {
      points,
      streak,
      unlockedLevels,
      answered,
      lessonStats,
    };
    const serialized = JSON.stringify(snapshot);
    if (serialized !== lastPersisted.current) {
      saveProgress(snapshot);
      lastPersisted.current = serialized;
    }
  }, [user, points, streak, unlockedLevels, answered, lessonStats, saveProgress]);

  const addPoints = (amount) => setPoints((p) => p + amount);
  const incrementStreak = () => setStreak((s) => s + 1);
  const resetStreak = () => setStreak(0);
  const unlockLevel = (id) => setUnlockedLevels((prev) => [...new Set([...prev, id])]);
  const registerAttempt = (lessonId, exerciseIndex, attempt) => {
    const key = `${lessonId}:${exerciseIndex}`;
    setAnswered((prev) => {
      if (Object.prototype.hasOwnProperty.call(prev, key)) return prev;
      setLessonStats((statsPrev) => {
        const stats = statsPrev[lessonId] || { correct: 0, incorrect: 0, completed: 0 };
        return {
          ...statsPrev,
          [lessonId]: {
            correct: stats.correct + (attempt.correct ? 1 : 0),
            incorrect: stats.incorrect + (!attempt.correct ? 1 : 0),
            completed: stats.completed + 1,
          },
        };
      });
      return {
        ...prev,
        [key]: {
          correct: Boolean(attempt.correct),
          answer: attempt.answer,
        },
      };
    });
    skipNextSave.current = false;
    skipNextPersistRef.current = true;
    const snapshot = {
      points,
      streak,
      unlockedLevels,
      answered: {
        ...answered,
        [key]: {
          correct: Boolean(attempt.correct),
          answer: attempt.answer,
        },
      },
      lessonStats: {
        ...lessonStats,
        [lessonId]: {
          correct:
            (lessonStats[lessonId]?.correct || 0) + (attempt.correct ? 1 : 0),
          incorrect:
            (lessonStats[lessonId]?.incorrect || 0) + (!attempt.correct ? 1 : 0),
          completed: (lessonStats[lessonId]?.completed || 0) + 1,
        },
      },
    };
    const serialized = JSON.stringify(snapshot);
    saveProgress(snapshot);
    lastPersisted.current = serialized;
  };
  const resetLessonProgress = (lessonId) => {
    setLessonStats((prev) => ({ ...prev, [lessonId]: { correct: 0, incorrect: 0, completed: 0 } }));
    setAnswered((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((key) => {
        if (key.startsWith(`${lessonId}:`)) {
          delete next[key];
        }
      });
      return next;
    });
    skipNextSave.current = true;
    skipNextPersistRef.current = true;
  };

  return (
    <UserProgressContext.Provider value={{
      points,
      streak,
      unlockedLevels,
      answered,
      lessonStats,
      currentLessonId,
      addPoints,
      incrementStreak,
      resetStreak,
      unlockLevel,
      setCurrentLessonId,
      setAnswered,
      setLessonStats,
      registerAttempt,
      resetLessonProgress,
    }}>
      {children}
    </UserProgressContext.Provider>
  );
}

export function useUserProgress() {
  return useContext(UserProgressContext);
}
