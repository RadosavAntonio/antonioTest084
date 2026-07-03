import {configureStore, combineReducers} from '@reduxjs/toolkit';
import {persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {baseApi} from './api';
import {nativeBridgeMiddleware} from './nativeBridge';
import {homeSlice} from '../modules/home/homeSlice';
import {exploreSlice} from '../modules/explore/exploreSlice';
import {settingsSlice} from '../modules/settings/settingsSlice';

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['home', 'explore', 'settings'],
};

const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  home: homeSlice.reducer,
  explore: exploreSlice.reducer,
  settings: settingsSlice.reducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Reactotron store enhancer (dev only)
const reactotronEnhancer = __DEV__
  ? require('../devtools/ReactotronConfig').default.createEnhancer?.()
  : undefined;

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER]},
    }).concat(baseApi.middleware, nativeBridgeMiddleware),
  enhancers: getDefaultEnhancers => {
    const enhancers = getDefaultEnhancers();
    return reactotronEnhancer ? enhancers.concat(reactotronEnhancer) : enhancers;
  },
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
