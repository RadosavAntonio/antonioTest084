import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

export function ExploreDetailScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Explore Detail</Text>
      <Text style={styles.description}>
        This secondary screen demonstrates navigation within a tab. Each tab's
        stack navigator is independent — perfect for micro-frontend boundaries.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24},
  title: {fontSize: 22, fontWeight: 'bold', marginBottom: 12},
  description: {fontSize: 14, textAlign: 'center', color: '#666'},
});
