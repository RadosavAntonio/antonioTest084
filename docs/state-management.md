# State Management

## Overview

This project uses **Redux Toolkit** with **RTK Query** for state management and API calls, plus **redux-persist** for offline persistence.

## Stack

| Library | Purpose |
|---------|---------|
| `@reduxjs/toolkit` | Redux store, slices, and RTK Query |
| `react-redux` | React bindings for Redux |
| `redux-persist` | Persist state to AsyncStorage |
| `@react-native-async-storage/async-storage` | Storage engine for persistence |

## Architecture

```
src/shell/
├── api.ts       # Global RTK Query baseApi (single instance)
└── store.ts     # Store configuration + persistence

src/modules/
├── home/homeSlice.ts        # Home state + API endpoints
├── explore/exploreSlice.ts  # Explore state + API endpoints
└── settings/settingsSlice.ts # Settings state + API endpoints
```

## Global API (RTK Query)

All API calls go through a single `baseApi` instance defined in `src/shell/api.ts`:

```ts
import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({baseUrl: 'https://jsonplaceholder.typicode.com'}),
  tagTypes: ['Home', 'Explore', 'Settings'],
  endpoints: () => ({}),
});
```

### Why a single API instance?

- **Shared cache** — if two modules fetch the same data, it's cached once
- **Tag invalidation** — one module can invalidate another module's cache
- **Single middleware** — one network layer, one set of interceptors
- **Deduplication** — identical in-flight requests are automatically merged

## Module Slices

Each module injects its own endpoints into the global `baseApi` and defines its own local state:

```ts
// src/modules/home/homeSlice.ts
import {baseApi} from '../../shell/api';

export const homeApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getPosts: builder.query({
      query: () => '/posts?_limit=5',
      providesTags: ['Home'],
    }),
  }),
});

export const {useGetPostsQuery} = homeApi;
```

This pattern means:
- Each module is self-contained (owns its endpoints + state)
- The shell doesn't need to know about module internals
- Modules can be added/removed without touching the API setup

## Persistence

### What is persisted

Only module slices (local state):
- `home` — visit count, preferences
- `explore` — search term
- `settings` — dark mode toggle

### What is NOT persisted

- API cache (`api` reducer) — re-fetched on app launch for freshness

### Configuration

```ts
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['home', 'explore', 'settings'],
};
```

### How it works

1. On app launch, `PersistGate` blocks rendering until state is rehydrated from AsyncStorage
2. Module slices are restored to their last-known state
3. API cache starts empty — RTK Query re-fetches as components mount

## Adding a New Module

To add a new module with its own state and API:

1. Create `src/modules/newModule/newModuleSlice.ts`:
```ts
import {createSlice} from '@reduxjs/toolkit';
import {baseApi} from '../../shell/api';

export const newModuleApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getData: builder.query({
      query: () => '/endpoint',
    }),
  }),
});

export const {useGetDataQuery} = newModuleApi;

export const newModuleSlice = createSlice({
  name: 'newModule',
  initialState: {},
  reducers: {},
});
```

2. Add the reducer to `src/shell/store.ts`:
```ts
import {newModuleSlice} from '../modules/newModule/newModuleSlice';

const rootReducer = combineReducers({
  // ...existing
  newModule: newModuleSlice.reducer,
});
```

3. Add to persistence whitelist if needed:
```ts
const persistConfig = {
  whitelist: ['home', 'explore', 'settings', 'newModule'],
};
```

## Typed Hooks

For type-safe usage in components, use the exported types from `store.ts`:

```ts
import type {RootState, AppDispatch} from '../../shell/store';
import {useSelector, useDispatch} from 'react-redux';

const dispatch = useDispatch<AppDispatch>();
const visitCount = useSelector((state: RootState) => state.home.visitCount);
```
