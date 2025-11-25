import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Audio } from 'expo-av';
import { useUserProgress } from './UserProgressContext';

export default function OrderCodeExercise({
  fragments,
  correctOrder,
  feedback,
  levelId,
  explanation,
  afterExplanation,
  completed = false,
  savedAttempt = null,
  onComplete = () => {},
}) {
  const initialOrder = React.useMemo(() => {
    const indices = fragments.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const matchesCorrect = indices.every((v, idx) => v === correctOrder[idx]);
    if (matchesCorrect && indices.length > 1) {
      [indices[0], indices[1]] = [indices[1], indices[0]];
    }
    return indices;
  }, [fragments, correctOrder]);
  const [order, setOrder] = useState(savedAttempt?.answer ?? initialOrder);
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

  useEffect(() => {
    if (completed && savedAttempt) {
      const restoredOrder = Array.isArray(savedAttempt.answer)
        ? [...savedAttempt.answer]
        : [...correctOrder];
      setOrder(restoredOrder);
      setShowResult(true);
      setResult(savedAttempt.correct ? 'success' : 'fail');
      setAlreadyCompleted(true);
    }
  }, [completed, savedAttempt, correctOrder]);

  const move = (from, to) => {
    if (alreadyCompleted) return;
    const newOrder = [...order];
    const [moved] = newOrder.splice(from, 1);
    newOrder.splice(to, 0, moved);
    setOrder(newOrder);
  };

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

  const check = () => {
    if (alreadyCompleted) return;
    setShowResult(true);
    const isCorrect = order.every((v, i) => v === correctOrder[i]);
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
      onComplete({ correct: isCorrect, answer: [...order] });
    }
  };

  return (
    <View style={styles.container}>
      {explanation && (
        <Animatable.Text animation="fadeIn" style={styles.tip}>{explanation}</Animatable.Text>
      )}
      <Text style={styles.title}>Ordena el código:</Text>
      {order.map((idx, i) => (
        <View key={i} style={styles.row}>
          <Text style={styles.code}>{fragments[idx]}</Text>
          <View style={styles.buttons}>
            {i > 0 && <Button title="↑" onPress={() => move(i, i - 1)} disabled={alreadyCompleted} />}
            {i < order.length - 1 && <Button title="↓" onPress={() => move(i, i + 1)} disabled={alreadyCompleted} />}
          </View>
        </View>
      ))}
      <Button title="Comprobar" onPress={check} disabled={alreadyCompleted} />
      {showResult && (
        <>
          <Animatable.Text
            animation={result === 'success' ? 'bounceIn' : 'shake'}
            style={result === 'success' ? styles.success : styles.fail}
          >
            {order.every((v, i) => v === correctOrder[i])
              ? (feedback?.success || '¡Correcto! 🎉')
              : (feedback?.fail || 'Incorrecto. Revisa el orden.')}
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
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#2A4D9B', textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  code: { fontFamily: 'monospace', fontSize: 16, backgroundColor: '#f3f4f6', padding: 8, borderRadius: 8, flex: 1, marginRight: 8 },
  buttons: { flexDirection: 'row', marginLeft: 8 },
  success: { color: '#22c55e', marginTop: 16, fontWeight: 'bold', textAlign: 'center' },
  fail: { color: '#ef4444', marginTop: 16, fontWeight: 'bold', textAlign: 'center' },
  tip: { color: '#2563eb', fontSize: 15, marginBottom: 10, fontStyle: 'italic', textAlign: 'center' },
  explanation: { color: '#64748b', fontSize: 15, marginTop: 10, textAlign: 'center', fontStyle: 'italic' },
});
