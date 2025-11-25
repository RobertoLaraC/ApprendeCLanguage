// components/MultipleChoiceExercise.js
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Audio } from 'expo-av';
import { useUserProgress } from './UserProgressContext';

export default function MultipleChoiceExercise({
  question,
  options,
  correctIndex,
  feedbacks,
  levelId,
  explanation,
  afterExplanation,
  completed = false,
  savedAttempt = null,
  onComplete = () => {},
}) {
  const [selected, setSelected] = useState(savedAttempt?.answer ?? null);
  const [showResult, setShowResult] = useState(completed);
  const [result, setResult] = useState(() => {
    if (completed) {
      return savedAttempt?.correct ? 'success' : 'fail';
    }
    return null;
  }); // 'success' | 'fail' | null
  const [showPoints, setShowPoints] = useState(false);
  const [alreadyCompleted, setAlreadyCompleted] = useState(completed);
  const { addPoints, incrementStreak, resetStreak, unlockLevel } = useUserProgress();

  const playSound = async (type) => {
    const sound = new Audio.Sound();
    try {
      await sound.loadAsync(
        type === 'success'
          ? require('../assets/sounds/success.mp3')
          : require('../assets/sounds/error.mp3')
      );
      await sound.playAsync();
      setTimeout(() => sound.unloadAsync(), 1500);
    } catch {}
  };

  useEffect(() => {
    if (completed && savedAttempt) {
      setSelected(savedAttempt.answer ?? null);
      setShowResult(true);
      setResult(savedAttempt.correct ? 'success' : 'fail');
      setAlreadyCompleted(true);
    }
  }, [completed, savedAttempt]);

  useEffect(() => {
    if (completed && savedAttempt) {
      setSelected(savedAttempt.answer ?? null);
      setShowResult(true);
      setResult(savedAttempt.correct ? 'success' : 'fail');
      setAlreadyCompleted(true);
    }
  }, [completed, savedAttempt]);

  const handleSelect = (index) => {
    if (alreadyCompleted) return;
    setSelected(index);
    setShowResult(true);
    const isCorrect = index === correctIndex;
    setResult(isCorrect ? 'success' : 'fail');
    playSound(isCorrect ? 'success' : 'fail');
    if (isCorrect) {
      addPoints(10);
      incrementStreak();
      setShowPoints(true);
      setTimeout(() => setShowPoints(false), 1200);
      if (!alreadyCompleted && levelId) {
        unlockLevel(levelId);
      }
    } else {
      resetStreak();
    }
    if (!alreadyCompleted) {
      setAlreadyCompleted(true);
      onComplete({ correct: isCorrect, answer: index });
    }
  };

  return (
    <View style={styles.container}>
      {explanation && (
        <Animatable.Text animation="fadeIn" style={styles.tip}>{explanation}</Animatable.Text>
      )}
      <Text style={styles.question}>{question}</Text>
      {options.map((opt, idx) => (
        <TouchableOpacity
          key={idx}
          style={[
            styles.option,
            showResult && idx === correctIndex && styles.correct,
            showResult && selected === idx && selected !== correctIndex && styles.incorrect,
          ]}
          onPress={() => !alreadyCompleted && handleSelect(idx)}
        >
          <Text style={styles.optionText}>{opt}</Text>
        </TouchableOpacity>
      ))}
      {showResult && (
        <>
          <Animatable.Text
            animation={result === 'success' ? 'bounceIn' : 'shake'}
            style={selected === correctIndex ? styles.success : styles.fail}
          >
            {feedbacks
              ? feedbacks[selected]
              : selected === correctIndex
              ? '¡Correcto! 🎉'
              : 'Incorrecto, intenta de nuevo.'}
          </Animatable.Text>
          {afterExplanation && (
            <Animatable.Text animation="fadeInUp" style={styles.explanation}>{afterExplanation}</Animatable.Text>
          )}
        </>
      )}
      {showPoints && (
        <Animatable.Text animation="bounceIn" style={{ color: '#f59e42', fontWeight: 'bold', textAlign: 'center', fontSize: 18 }}>
          +10 puntos
        </Animatable.Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 32, backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2, marginBottom: 24 },
  question: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#2A4D9B', textAlign: 'center' },
  option: {
    backgroundColor: '#e0e7ff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    transition: 'all 0.2s',
  },
  optionText: { fontSize: 16 },
  correct: { backgroundColor: '#a7f3d0', borderColor: '#22c55e' },
  incorrect: { backgroundColor: '#fecaca', borderColor: '#ef4444' },
  success: { color: '#22c55e', marginTop: 16, fontWeight: 'bold', textAlign: 'center' },
  fail: { color: '#ef4444', marginTop: 16, fontWeight: 'bold', textAlign: 'center' },
  tip: { color: '#2563eb', fontSize: 15, marginBottom: 10, fontStyle: 'italic', textAlign: 'center' },
  explanation: { color: '#64748b', fontSize: 15, marginTop: 10, textAlign: 'center', fontStyle: 'italic' },
});
