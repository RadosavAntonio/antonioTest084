import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SettingsMainScreen} from './SettingsMainScreen';
import {SettingsDetailScreen} from './SettingsDetailScreen';

const Stack = createNativeStackNavigator();

export function SettingsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="SettingsMain" component={SettingsMainScreen} options={{title: 'Settings'}} />
      <Stack.Screen name="SettingsDetail" component={SettingsDetailScreen} options={{title: 'Settings Detail'}} />
    </Stack.Navigator>
  );
}
