import {Middleware} from '@reduxjs/toolkit';
import {NativeModules} from 'react-native';

const {StoreObserverModule} = NativeModules;

/**
 * Redux middleware that bridges state changes to native.
 *
 * On every Redux action dispatch, this middleware:
 * 1. Serializes counter values from all module slices → pushes to native as "counters"
 * 2. Pushes the Explore typed name → native as "exploreName"
 * 3. Extracts latest RTK Query result/error → native as "apiData"/"apiErrors"
 *
 * Native views (iOS/Android) observe these updates reactively via:
 * - iOS: NotificationCenter ("RNStateChange")
 * - Android: StoreObserverModule companion object listeners
 */
export const nativeBridgeMiddleware: Middleware = store => next => action => {
  const result = next(action);
  const state = store.getState();

  // Push counters to native — each module's counter as a flat integer
  try {
    const counters = JSON.stringify({
      home: state.home?.counter ?? 0,
      explore: state.explore?.counter ?? 0,
      settings: state.settings?.counter ?? 0,
    });
    StoreObserverModule?.updateState('counters', counters);
    StoreObserverModule?.updateState('exploreName', state.explore?.name ?? '');
  } catch {}

  // Push API data to native (from RTK Query cache)
  // Native views match on query key substrings (e.g. "getCatFact", "getAgePrediction", "getRandomFact")
  try {
    const apiState = state.api?.queries;
    if (apiState) {
      const apiData: Record<string, any> = {};
      const apiErrors: Record<string, any> = {};
      const latestByEndpoint: Record<string, {key: string; timestamp: number}> = {};

      for (const key of Object.keys(apiState)) {
        const query = apiState[key];
        if (query?.status === 'fulfilled' || query?.status === 'rejected') {
          const endpointName = query.endpointName ?? key;
          const timestamp = query.fulfilledTimeStamp ?? query.startedTimeStamp ?? 0;
          const current = latestByEndpoint[endpointName];
          if (!current || timestamp >= current.timestamp) {
            latestByEndpoint[endpointName] = {key, timestamp};
          }
        }
      }

      for (const {key} of Object.values(latestByEndpoint)) {
        const query = apiState[key];
        if (query.status === 'fulfilled') {
          apiData[key] = query.data;
        } else {
          apiErrors[key] = {
            endpointName: query.endpointName,
            originalArgs: query.originalArgs,
            error: query.error,
          };
        }
      }

      if (Object.keys(apiData).length > 0) {
        StoreObserverModule?.updateState('apiData', JSON.stringify(apiData));
      }
      StoreObserverModule?.updateState('apiErrors', JSON.stringify(apiErrors));
    }
  } catch {}

  return result;
};
