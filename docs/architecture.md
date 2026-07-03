# Architecture

## Overview

This app follows a **shell + modules** architecture designed for micro-frontend deployment with Re.Pack's Module Federation.

## Project Structure

```
src/
├── shell/                        # Host app (released to store)
│   ├── AppNavigator.tsx          # Bottom tab bar — the app shell
│   ├── api.ts                    # Global RTK Query baseApi
│   └── store.ts                  # Redux store + persistence config
│
└── modules/                      # Mini-apps (independently deployable)
    ├── home/
    │   ├── HomeStack.tsx         # Home tab stack navigator
    │   ├── HomeMainScreen.tsx
    │   ├── HomeDetailScreen.tsx
    │   └── homeSlice.ts          # Home Redux slice + API endpoints
    ├── explore/
    │   ├── ExploreStack.tsx
    │   ├── ExploreMainScreen.tsx
    │   ├── ExploreDetailScreen.tsx
    │   └── exploreSlice.ts       # Explore Redux slice + API endpoints
    └── settings/
        ├── SettingsStack.tsx
        ├── SettingsMainScreen.tsx
        ├── SettingsDetailScreen.tsx
        └── settingsSlice.ts      # Settings Redux slice + API endpoints

App.tsx                           # Root: Provider + PersistGate + Navigation
rspack.config.mjs                 # Re.Pack bundler configuration
react-native.config.js            # Hooks Re.Pack into RN CLI
```

## Shell vs Modules

### Shell (`src/shell/`)

The shell is the **host application** that gets submitted to the App Store / Play Store. It contains:

- The bottom tab navigator (the constant UI frame)
- The Redux store configuration
- The global RTK Query API instance
- Persistence setup (redux-persist + AsyncStorage)

The shell is responsible for bootstrapping the app and loading modules.

### Modules (`src/modules/`)

Each module is a self-contained **mini-app** that owns:

- Its own stack navigator (screens + navigation)
- Its own Redux slice (local state)
- Its own API endpoints (injected into the global baseApi)

Modules are designed to be independently deployable via Module Federation. Each module folder maps to what would become a separate remote container in a production micro-frontend setup.

## Data Flow

```
App.tsx
  └── Provider (Redux store)
        └── PersistGate (rehydrates persisted state)
              └── NavigationContainer
                    └── AppNavigator (shell — bottom tabs)
                          ├── HomeStack (module)
                          ├── ExploreStack (module)
                          └── SettingsStack (module)
```

## Key Design Decisions

1. **Single global API instance** — All modules inject endpoints into one `baseApi`. This ensures shared caching, deduplication, and tag-based invalidation across the entire app.

2. **Per-module slices** — Each module owns its state. The shell combines them but doesn't know their internals.

3. **Persistence whitelist** — Only module slices are persisted. API cache is not persisted (re-fetched on app launch for freshness).

4. **Independent navigation stacks** — Each tab has its own stack navigator, creating natural micro-frontend boundaries.
