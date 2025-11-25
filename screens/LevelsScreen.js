// screens/LevelsScreen.js
import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import levels from '../data/levels';
import LevelCard from '../components/LevelCard';
import { useAuth } from '../components/AuthContext';

export default function LevelsScreen() {
  const { user } = useAuth();
  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>¡Hola, {user?.name || 'aprendiz'}!</Text>
      <Text style={styles.title}>Niveles de Aprendizaje</Text>
      <FlatList
        data={levels}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <LevelCard level={item} />}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  greeting: { fontSize: 18, fontWeight: '600', marginTop: 8, marginBottom: 4, textAlign: 'center', color: '#1d4ed8' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
});
