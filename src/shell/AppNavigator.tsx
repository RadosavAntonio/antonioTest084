import React from 'react';
import {Pressable, SafeAreaView, StyleSheet, Text, View} from 'react-native';
import {HomeMainScreen} from '../modules/home/HomeMainScreen';
import {ExploreMainScreen} from '../modules/explore/ExploreMainScreen';
import {SettingsMainScreen} from '../modules/settings/SettingsMainScreen';

type TabKey = 'home' | 'explore' | 'settings';

const tabs: Array<{key: TabKey; label: string; icon: string}> = [
  {key: 'home', label: 'Home', icon: '⌂'},
  {key: 'explore', label: 'Explore', icon: '⌕'},
  {key: 'settings', label: 'Settings', icon: '⚙'},
];

export function AppNavigator() {
  const [activeTab, setActiveTab] = React.useState<TabKey>('home');

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.content}>
        {activeTab === 'home' ? <HomeMainScreen /> : null}
        {activeTab === 'explore' ? <ExploreMainScreen /> : null}
        {activeTab === 'settings' ? <SettingsMainScreen /> : null}
      </View>

      <View style={styles.tabBar}>
        {tabs.map(tab => {
          const isActive = tab.key === activeTab;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="button"
              accessibilityState={{selected: isActive}}
              onPress={() => setActiveTab(tab.key)}
              style={styles.tabButton}>
              <Text style={[styles.tabIcon, isActive && styles.activeText]}>{tab.icon}</Text>
              <Text style={[styles.tabLabel, isActive && styles.activeText]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#fff'},
  content: {flex: 1},
  tabBar: {
    flexDirection: 'row',
    borderTopColor: '#D6D6D6',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingBottom: 8,
    paddingTop: 8,
    backgroundColor: '#fff',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 48,
  },
  tabIcon: {fontSize: 20, color: '#666'},
  tabLabel: {fontSize: 12, color: '#666'},
  activeText: {color: '#007AFF', fontWeight: '600'},
});
