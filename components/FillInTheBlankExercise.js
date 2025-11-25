import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Audio } from 'expo-av';
import { useUserProgress } from './UserProgressContext';

export default function FillInTheBlankExercise({
  prompt = '',
  correctAnswer = '',
  levelId = '',
  explanation = '',
  afterExplanation = '',
  completed = false,
  savedAttempt = null,
  onComplete = () => {},
}) {
  const [input, setInput] = useState(savedAttempt?.answer ?? '');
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
      setInput(savedAttempt.answer ?? '');
      setShowResult(true);
      setResult(savedAttempt.correct ? 'success' : 'fail');
      setAlreadyCompleted(true);
    }
  }, [completed, savedAttempt]);

  const checkAnswer = () => {
    setShowResult(true);
    const isCorrect = input.trim() === correctAnswer.trim();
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
      onComplete({ correct: isCorrect, answer: input.trim() });
    }
  };

  return (
    <View style={styles.container}>
      {explanation && (
        <Animatable.Text animation="fadeIn" style={styles.tip}>{explanation}</Animatable.Text>
      )}
      <Text style={styles.prompt}>{prompt}</Text>
      <TextInput
        style={styles.input}
        value={input}
        onChangeText={setInput}
        editable={!alreadyCompleted}
        placeholder="Escribe tu respuesta"
      />
      <Button title="Comprobar" onPress={checkAnswer} disabled={alreadyCompleted} />
      {showResult && (
        <>
          <Animatable.Text
            animation={result === 'success' ? 'bounceIn' : 'shake'}
            style={input.trim() === correctAnswer.trim() ? styles.success : styles.fail}
          >
            {input.trim() === correctAnswer.trim() ? '¡Correcto!' : `Incorrecto. Respuesta: ${correctAnswer}`}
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
  prompt: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#2A4D9B', textAlign: 'center' },
  input: { borderWidth: 2, borderColor: '#a5b4fc', borderRadius: 10, padding: 10, marginBottom: 12, backgroundColor: '#f1f5f9', fontSize: 16 },
  success: { color: '#22c55e', marginTop: 16, fontWeight: 'bold', textAlign: 'center' },
  fail: { color: '#ef4444', marginTop: 16, fontWeight: 'bold', textAlign: 'center' },
  tip: { color: '#2563eb', fontSize: 15, marginBottom: 10, fontStyle: 'italic', textAlign: 'center' },
  explanation: { color: '#64748b', fontSize: 15, marginTop: 10, textAlign: 'center', fontStyle: 'italic' },
});
