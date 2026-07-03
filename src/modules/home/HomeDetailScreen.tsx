import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function HomeDetailScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home Detail</Text>
      <Text style={styles.description}>
        This secondary screen lives within the Home stack. With Re.Pack, this
        entire stack could be code-split into its own chunk and loaded on
        demand.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  description: { fontSize: 14, textAlign: 'center', color: '#666' },
});
