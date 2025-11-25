// LevelsScreen convertido a levels.tsx para Expo Router

import React, { useEffect } from 'react';
import { Text, FlatList, StyleSheet, ScrollView, ActivityIndicator, View, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import levels from '../data/levels';
import LevelCard from '../components/LevelCard';
import { useUserProgress } from '../components/UserProgressContext';
import { useAuth } from '../components/AuthContext';


export default function LevelsScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const { user, initializing, logout } = useAuth();
  const { points, streak } = useUserProgress();

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={logout} style={{ marginRight: 12 }}>
          <Text style={{ color: '#1d4ed8', fontWeight: '600' }}>Cerrar sesión</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, logout]);

  useEffect(() => {
    if (!initializing && !user) {
      router.replace('/auth');
    }
  }, [initializing, user, router]);

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#2A4D9B" />
      </View>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Niveles de Aprendizaje</Text>
      <Text style={styles.subtitle}>
        Elige tu nivel para comenzar a aprender. Los colores y títulos te ayudarán a identificar el progreso y la dificultad de cada nivel.
      </Text>
      <Text style={styles.stats}>
        Puntos: {points}   |   Racha: {streak} 🔥
      </Text>
      <FlatList
        data={levels}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <LevelCard level={item} />}
        scrollEnabled={false}
        contentContainerStyle={styles.levelList}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: '#f3f4f6', // gris claro para mayor contraste
    minHeight: '100%',
    justifyContent: 'flex-start',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#1e293b',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 18,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: 8,
  },
  stats: {
    fontSize: 16,
    color: '#4f46e5',
    fontWeight: 'bold',
    marginBottom: 18,
    textAlign: 'center',
    backgroundColor: '#e0e7ff',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  levelList: {
    paddingBottom: 32,
    gap: 8,
  },
});
