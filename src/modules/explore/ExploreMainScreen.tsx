import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Pressable, ScrollView, TextInput} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import {RootState} from '../../shell/store';
import {incrementCounter, decrementCounter, setName, useGetAgePredictionQuery} from './exploreSlice';
import {ExploreNativeView} from '../../components/NativeModuleView';

function getAgePredictionErrorMessage(error: unknown) {
  if (!error || typeof error !== 'object') {
    return 'Age prediction unavailable';
  }

  const status = 'status' in error ? error.status : undefined;
  if (status === 429) {
    return 'Agify API rate limit reached';
  }
  if (status) {
    return `Agify API error (${status})`;
  }
  return 'Age prediction unavailable';
}

export function ExploreMainScreen() {
  const dispatch = useDispatch();
  const counter = useSelector((s: RootState) => s.explore.counter);
  const name = useSelector((s: RootState) => s.explore.name ?? '');
  const [debouncedName, setDebouncedName] = useState(name);
  const queryName = debouncedName.trim();
  const {data, error, isFetching} = useGetAgePredictionQuery(queryName, {skip: !queryName});

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedName(name), 350);
    return () => clearTimeout(timeout);
  }, [name]);

  const handleNameChange = (nextName: string) => {
    dispatch(setName(nextName));
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🔍 Explore Tab</Text>
      <Text style={styles.label}>Counter: {counter}</Text>
      <View style={styles.row}>
        <Pressable style={styles.button} onPress={() => dispatch(decrementCounter())}>
          <Text style={styles.buttonText}>−</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={() => dispatch(incrementCounter())}>
          <Text style={styles.buttonText}>+</Text>
        </Pressable>
      </View>
      <Text style={styles.sectionTitle}>Age Prediction (Agify API):</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={handleNameChange}
        placeholder="Enter a name..."
        placeholderTextColor="#999"
      />
      <Text style={styles.apiData}>
        {isFetching
          ? 'Loading...'
          : error
            ? getAgePredictionErrorMessage(error)
          : data
            ? `👤 ${data.name} → predicted age: ${data.age ?? 'unknown'}`
            : 'Enter a name above'}
      </Text>
      <Text style={styles.nativeTitle}>⬇️ Native View (reads Redux store reactively):</Text>
      <ExploreNativeView style={styles.nativeView} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flexGrow: 1, alignItems: 'center', padding: 24},
  title: {fontSize: 24, fontWeight: 'bold', marginBottom: 12},
  label: {fontSize: 18, marginBottom: 8},
  row: {flexDirection: 'row', gap: 12, marginBottom: 16},
  button: {backgroundColor: '#34C759', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8},
  buttonText: {color: '#fff', fontSize: 20, fontWeight: '600'},
  sectionTitle: {fontSize: 16, fontWeight: '600', marginBottom: 8},
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: '80%',
    marginBottom: 8,
    fontSize: 16,
  },
  apiData: {fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 16},
  nativeTitle: {fontSize: 13, color: '#888', marginBottom: 4},
  nativeView: {width: '100%', height: 120, marginTop: 8},
});
