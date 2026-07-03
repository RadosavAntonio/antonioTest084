import React from 'react';
import {
  NativeEventEmitter,
  NativeModules,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { SettingsNativeView } from '../../components/NativeModuleView';
import { RootState } from '../../shell/store';
import {
  decrementCounter,
  incrementCounter,
  useGetRandomFactQuery,
} from './settingsSlice';

export function SettingsMainScreen() {
  const dispatch = useDispatch();
  const counter = useSelector((s: RootState) => s.settings.counter);
  const { data, isFetching, refetch } = useGetRandomFactQuery();
  const [showNative, setShowNative] = React.useState(false);

  React.useEffect(() => {
    if (!showNative) return;
    const emitter = new NativeEventEmitter(NativeModules.StoreObserverModule);
    const sub = emitter.addListener('SettingsNativeBack', () =>
      setShowNative(false),
    );
    return () => sub.remove();
  }, [showNative]);

  if (showNative) {
    return <SettingsNativeView style={styles.nativeView} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>⚙️ Settings Tab</Text>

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

      <Text style={styles.sectionTitle}>Random Fact (uselessfacts API):</Text>
      <Text style={styles.apiData}>
        {isFetching ? 'Loading...' : data?.text ?? 'N/A'}
      </Text>
      <Pressable style={styles.refetchButton} onPress={refetch}>
        <Text style={styles.refetchText}>🔄 New Fact</Text>
      </Pressable>

      <Pressable
        style={styles.fullScreenButton}
        onPress={() => setShowNative(true)}
      >
        <Text style={styles.fullScreenText}>
          Open Native Settings Full Screen
        </Text>
      </Pressable>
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
    backgroundColor: '#AF52DE',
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
    backgroundColor: '#F5EEFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
  },
  refetchText: { fontSize: 14, color: '#AF52DE' },
  nativeView: { flex: 1, width: '100%' },
  fullScreenButton: {
    marginTop: 8,
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 8,
  },
  fullScreenText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
