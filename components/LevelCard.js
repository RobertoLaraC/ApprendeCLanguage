// components/LevelCard.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useUserProgress } from './UserProgressContext';
import { Ionicons } from '@expo/vector-icons';

const CATEGORY_COLORS = {
  principiante: '#dbeafe', // azul suave
  intermedio: '#dcfce7',   // verde suave
  avanzado: '#fce7c3',     // naranja suave
};

const TITLE_COLORS = {
  principiante: '#1e3a8a',
  intermedio: '#166534',
  avanzado: '#92400e',
};

export default function LevelCard({ level }) {
  const router = useRouter();
  const { unlockedLevels, lessonStats } = useUserProgress();
  const cardColor = CATEGORY_COLORS[level.category] || '#e0e7ff';
  const titleColor = TITLE_COLORS[level.category] || '#1f2937';
  const lessonStat = lessonStats[level.id] || { correct: 0, incorrect: 0, completed: 0 };
  const isCompleted = unlockedLevels.includes(level.id) && lessonStat.completed > 0;
  const isUnlocked = unlockedLevels.includes(level.id);
  const hasProgress = lessonStat.completed > 0;
  return (
    <TouchableOpacity
      style={[
        styles.card,
        { backgroundColor: cardColor },
        !isUnlocked && styles.cardLocked,
      ]}
      onPress={() => {
        if (!isUnlocked) {
          Alert.alert(
            'Lección bloqueada',
            'Completa la lección anterior para desbloquear esta.'
          );
          return;
        }
        router.push(`/lesson/${level.id}`);
      }}
      activeOpacity={isUnlocked ? 0.7 : 1}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={[styles.levelTitle, { color: titleColor }]}>{level.title}</Text>
        <View style={styles.statusRow}>
          {hasProgress && (
            <Text style={styles.statsText}>
              ✅ {lessonStat.correct} · ⚠️ {lessonStat.incorrect}
            </Text>
          )}
          {isUnlocked && (
            <Ionicons
              name="checkmark-circle"
              size={24}
              color={isCompleted ? '#22c55e' : '#fbbf24'}
              style={{ marginLeft: 8 }}
            />
          )}
        </View>
      </View>
      <Text style={styles.levelDesc}>{level.description}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#cbd5f5',
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  cardLocked: {
    opacity: 0.6,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsText: {
    fontSize: 13,
    color: '#1e293b',
    marginRight: 6,
    fontWeight: '600',
  },
  levelTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  levelDesc: { fontSize: 14, color: '#2f3640', lineHeight: 20 },
});
