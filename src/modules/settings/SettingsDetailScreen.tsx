import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

export function SettingsDetailScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings Detail</Text>
      <Text style={styles.description}>
        This secondary screen is part of the Settings stack. Re.Pack replaces
        Metro as the bundler, giving you webpack/rspack capabilities while
        keeping the React Native developer experience intact.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24},
  title: {fontSize: 22, fontWeight: 'bold', marginBottom: 12},
  description: {fontSize: 14, textAlign: 'center', color: '#666'},
});
