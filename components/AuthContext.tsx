import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import users from '../data/users';

type UserRecord = {
  username: string;
  password: string;
  name: string;
};

const credentials = users as UserRecord[];

type ProgressSnapshot = {
  points: number;
  streak: number;
  unlockedLevels: string[];
};

type PersistedProgress = ProgressSnapshot & {
  answered: Record<string, boolean>;
  lessonStats: Record<string, { correct: number; incorrect: number; completed: number }>;
};

type StoredUser = {
  username: string;
  name: string;
};

type AuthUser = StoredUser & {
  progressFile: string | null;
  progress: PersistedProgress;
};

type AuthContextValue = {
  user: AuthUser | null;
  initializing: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  saveProgress: (progress: PersistedProgress) => Promise<void>;
};

const STORAGE_KEY = 'aprende-c:user';
const PROGRESS_STORAGE_PREFIX = 'aprende-c:progress:';
const FILE_SYSTEM_ENABLED = Platform.OS !== 'web' && !!FileSystem.documentDirectory;
const ROOT_DIRECTORY =
  FileSystem.documentDirectory || FileSystem.cacheDirectory || '';
const BASE_PROGRESS_DIR = `${ROOT_DIRECTORY}aprende_c_storage`;
const DEFAULT_PROGRESS: PersistedProgress = {
  points: 0,
  streak: 0,
  unlockedLevels: ['1'],
  answered: {},
  lessonStats: {},
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function ensureDirectoryExists(path: string) {
  if (!FILE_SYSTEM_ENABLED) return;
  try {
    const info = await FileSystem.getInfoAsync(path);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(path, { intermediates: true });
    }
  } catch (error) {
    console.warn('Error ensuring directory exists', error);
    throw error;
  }
}

async function ensureProgressFile(
  username: string
): Promise<{ filePath: string | null; progress: PersistedProgress }> {
  if (!FILE_SYSTEM_ENABLED) {
    try {
      const stored = await AsyncStorage.getItem(`${PROGRESS_STORAGE_PREFIX}${username}`);
      if (!stored) {
        const fallbackProgress = {
          points: DEFAULT_PROGRESS.points,
          streak: DEFAULT_PROGRESS.streak,
          unlockedLevels: [...DEFAULT_PROGRESS.unlockedLevels],
          answered: { ...DEFAULT_PROGRESS.answered },
          lessonStats: { ...DEFAULT_PROGRESS.lessonStats },
        };
        await AsyncStorage.setItem(
          `${PROGRESS_STORAGE_PREFIX}${username}`,
          JSON.stringify(fallbackProgress)
        );
        return { filePath: null, progress: fallbackProgress };
      }
      const parsed = JSON.parse(stored) as Partial<ProgressSnapshot> & {
        answered?: Record<string, boolean>;
        lessonStats?: Record<string, { correct: number; incorrect: number; completed: number }>;
      };
      return {
        filePath: null,
        progress: {
          points: parsed.points ?? DEFAULT_PROGRESS.points,
          streak: parsed.streak ?? DEFAULT_PROGRESS.streak,
          unlockedLevels: parsed.unlockedLevels
            ? [...parsed.unlockedLevels]
            : [...DEFAULT_PROGRESS.unlockedLevels],
          answered: parsed.answered ? { ...parsed.answered } : { ...DEFAULT_PROGRESS.answered },
          lessonStats: parsed.lessonStats
            ? { ...parsed.lessonStats }
            : { ...DEFAULT_PROGRESS.lessonStats },
        },
      };
    } catch (error) {
      console.warn('Error reading progress from AsyncStorage', error);
      const fallbackProgress = {
        points: DEFAULT_PROGRESS.points,
        streak: DEFAULT_PROGRESS.streak,
        unlockedLevels: [...DEFAULT_PROGRESS.unlockedLevels],
        answered: { ...DEFAULT_PROGRESS.answered },
        lessonStats: { ...DEFAULT_PROGRESS.lessonStats },
      };
      return { filePath: null, progress: fallbackProgress };
    }
  }

  await ensureDirectoryExists(BASE_PROGRESS_DIR);
  const userDir = `${BASE_PROGRESS_DIR}/${username}`;
  await ensureDirectoryExists(userDir);
  const filePath = `${userDir}/progress.json`;
  const info = await FileSystem.getInfoAsync(filePath);
  if (!info.exists) {
    await FileSystem.writeAsStringAsync(
      filePath,
      JSON.stringify(DEFAULT_PROGRESS),
      { encoding: FileSystem.EncodingType.UTF8 }
    );
    const snapshot = {
      filePath,
      progress: {
        points: DEFAULT_PROGRESS.points,
        streak: DEFAULT_PROGRESS.streak,
        unlockedLevels: [...DEFAULT_PROGRESS.unlockedLevels],
        answered: { ...DEFAULT_PROGRESS.answered },
        lessonStats: { ...DEFAULT_PROGRESS.lessonStats },
      },
    };
    await AsyncStorage.setItem(
      `${PROGRESS_STORAGE_PREFIX}${username}`,
      JSON.stringify(snapshot.progress)
    );
    return snapshot;
  }

  try {
    const content = await FileSystem.readAsStringAsync(filePath, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    const parsed = JSON.parse(content) as Partial<ProgressSnapshot> & {
      answered?: Record<string, boolean>;
      lessonStats?: Record<string, { correct: number; incorrect: number; completed: number }>;
    };
    const normalizedAnswered: Record<string, { correct: boolean; answer: any }> = {};
    Object.entries(parsed.answered ?? {}).forEach(([key, value]) => {
      if (value && typeof value === 'object' && 'correct' in value) {
        normalizedAnswered[key] = {
          correct: Boolean(value.correct),
          answer: value.answer,
        };
      } else {
        normalizedAnswered[key] = { correct: Boolean(value), answer: undefined };
      }
    });
    const normalizedStats: Record<string, { correct: number; incorrect: number; completed: number }> = {};
    Object.entries(parsed.lessonStats ?? {}).forEach(([lessonId, stats]) => {
      if (stats && typeof stats === 'object') {
        normalizedStats[lessonId] = {
          correct: Number(stats.correct ?? 0),
          incorrect: Number(stats.incorrect ?? 0),
          completed: Number(stats.completed ?? 0),
        };
      }
    });
    const snapshot = {
      filePath,
      progress: {
        points: parsed.points ?? DEFAULT_PROGRESS.points,
        streak: parsed.streak ?? DEFAULT_PROGRESS.streak,
        unlockedLevels: parsed.unlockedLevels
          ? [...parsed.unlockedLevels]
          : [...DEFAULT_PROGRESS.unlockedLevels],
        answered: normalizedAnswered,
        lessonStats: normalizedStats,
      },
    };
    await AsyncStorage.setItem(
      `${PROGRESS_STORAGE_PREFIX}${username}`,
      JSON.stringify(snapshot.progress)
    );
    return snapshot;
  } catch (error) {
    console.warn('Error reading progress file, resetting', error);
    await FileSystem.writeAsStringAsync(
      filePath,
      JSON.stringify(DEFAULT_PROGRESS),
      { encoding: FileSystem.EncodingType.UTF8 }
    );
    await AsyncStorage.setItem(
      `${PROGRESS_STORAGE_PREFIX}${username}`,
      JSON.stringify({
        points: DEFAULT_PROGRESS.points,
        streak: DEFAULT_PROGRESS.streak,
        unlockedLevels: [...DEFAULT_PROGRESS.unlockedLevels],
        answered: { ...DEFAULT_PROGRESS.answered },
        lessonStats: { ...DEFAULT_PROGRESS.lessonStats },
      })
    );
    return {
      filePath,
      progress: {
        points: DEFAULT_PROGRESS.points,
        streak: DEFAULT_PROGRESS.streak,
        unlockedLevels: [...DEFAULT_PROGRESS.unlockedLevels],
        answered: { ...DEFAULT_PROGRESS.answered },
        lessonStats: { ...DEFAULT_PROGRESS.lessonStats },
      },
    };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const bootstrap = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as StoredUser;
          const { filePath, progress } = await ensureProgressFile(parsed.username);
          if (!cancelled) {
            setUser({ ...parsed, progressFile: filePath, progress });
          }
        }
      } catch (error) {
        console.warn('Error loading stored session', error);
        await AsyncStorage.removeItem(STORAGE_KEY);
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    };

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const normalized = username.trim().toLowerCase();
    const candidate = credentials.find(
      (u) => u.username.toLowerCase() === normalized && u.password === password
    );
    if (!candidate) {
      throw new Error('Credenciales incorrectas. Verifica tu usuario y contraseña.');
    }

    const { filePath, progress } = await ensureProgressFile(candidate.username);
    const storedUser: StoredUser = {
      username: candidate.username,
      name: candidate.name,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(storedUser));
    setUser({ ...storedUser, progressFile: filePath, progress });
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const saveProgress = useCallback(
    async (progress: PersistedProgress) => {
      if (!user) return;
      const normalized = {
        points: progress.points,
        streak: progress.streak,
        unlockedLevels: [...progress.unlockedLevels],
        answered: { ...progress.answered },
        lessonStats: { ...progress.lessonStats },
      };
      try {
        await AsyncStorage.setItem(
          `${PROGRESS_STORAGE_PREFIX}${user.username}`,
          JSON.stringify(normalized)
        );
        if (FILE_SYSTEM_ENABLED && user.progressFile) {
          await FileSystem.writeAsStringAsync(
            user.progressFile,
            JSON.stringify(normalized),
            { encoding: FileSystem.EncodingType.UTF8 }
          );
        }
        setUser((prev) => (prev ? { ...prev, progress: normalized } : prev));
      } catch (error) {
        console.warn('Error saving progress snapshot', error);
      }
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      initializing,
      login,
      logout,
      saveProgress,
    }),
    [user, initializing, login, logout, saveProgress]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}

