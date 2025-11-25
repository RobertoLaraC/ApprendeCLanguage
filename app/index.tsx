// HomeScreen convertido a index.tsx para Expo Router

import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../components/AuthContext';

export default function HomeScreen() {
  const router = useRouter();
  const { user, initializing } = useAuth();

  useEffect(() => {
    if (initializing) return;
    router.replace(user ? '/levels' : '/auth');
  }, [initializing, user, router]);

  if (!user && initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#2A4D9B" />
      </View>
    );
  }

  return null;
}
