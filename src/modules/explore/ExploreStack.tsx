import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ExploreMainScreen} from './ExploreMainScreen';
import {ExploreDetailScreen} from './ExploreDetailScreen';

const Stack = createNativeStackNavigator();

export function ExploreStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ExploreMain" component={ExploreMainScreen} options={{title: 'Explore'}} />
      <Stack.Screen name="ExploreDetail" component={ExploreDetailScreen} options={{title: 'Explore Detail'}} />
    </Stack.Navigator>
  );
}
