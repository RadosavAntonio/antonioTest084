import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { HomeNativeView } from '../../components/NativeModuleView';
import { RootState } from '../../shell/store';
import {
  decrementCounter,
  incrementCounter,
  useGetCatFactQuery,
} from './homeSlice';

export function HomeMainScreen() {
  const dispatch = useDispatch();
  const counter = useSelector((s: RootState) => s.home.counter);
  const { data, isFetching, refetch } = useGetCatFactQuery();
  const [directFetch, setDirectFetch] = React.useState<string>('not tested');

  React.useEffect(() => {
    fetch('https://meowfacts.herokuapp.com/')
      .then(res => {
        setDirectFetch(`status: ${res.status}`);
        return res.json();
      })
      .then(json => setDirectFetch(`OK: ${JSON.stringify(json).slice(0, 80)}`))
      .catch(err => setDirectFetch(`ERROR: ${err.message}`));
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🏠 Home Tab</Text>

      <Text style={styles.sectionTitle}>Counter (RN → Native bridge):</Text>
      <Text style={styles.label}>Counter: {counter}</Text>
      <View style={styles.row}>
        <Pressable
          style={styles.button}
          onPress={() => dispatch(decrementCounter())}
        >
          <Text style={styles.buttonText}>−</Text>
        </Pressable>
        <Pressable
          style={styles.button}
          onPress={() => dispatch(incrementCounter())}
        >
          <Text style={styles.buttonText}>+</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Cat Fact (catfact.ninja API):</Text>
      <Text style={styles.apiData}>
        {isFetching ? 'Loading...' : data?.fact ?? 'N/A'}
      </Text>
      <Text style={styles.apiData}>Direct fetch: {directFetch}</Text>
      <Pressable style={styles.refetchButton} onPress={refetch}>
        <Text style={styles.refetchText}>🔄 New Fact</Text>
      </Pressable>

      <Text style={styles.nativeTitle}>
        ⬇️ Native View (reads Redux store reactively):
      </Text>
      <HomeNativeView style={styles.nativeView} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  label: { fontSize: 18, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: { color: '#fff', fontSize: 20, fontWeight: '600' },
  apiData: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  refetchButton: {
    backgroundColor: '#E8F0FE',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
  },
  refetchText: { fontSize: 14, color: '#007AFF' },
  nativeTitle: { fontSize: 13, color: '#888', marginBottom: 4 },
  nativeView: { width: '100%', height: 120, marginTop: 8 },
});
