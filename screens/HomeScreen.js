// screens/HomeScreen.js
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>¡Bienvenido a Aprende C Language!</Text>
      <Text style={styles.subtitle}>Aprende C desde cero, paso a paso.</Text>
      <Button
        title="Comenzar"
        onPress={() => navigation.navigate('Levels')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  subtitle: { fontSize: 18, marginBottom: 32, textAlign: 'center' },
});
