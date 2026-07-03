import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { HomeDetailScreen } from './HomeDetailScreen';
import { HomeMainScreen } from './HomeMainScreen';

const Stack = createNativeStackNavigator();

export function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HomeMain"
        component={HomeMainScreen}
        options={{ title: 'Home' }}
      />
      <Stack.Screen
        name="HomeDetail"
        component={HomeDetailScreen}
        options={{ title: 'Home Detail' }}
      />
    </Stack.Navigator>
  );
}
