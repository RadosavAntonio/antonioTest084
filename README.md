# Re.Pack Demo App

A React Native app bundled with [Re.Pack](https://re-pack.dev) (Rspack) instead of Metro, demonstrating a 3-tab architecture where each tab acts as an independent mini-app.

## Getting Started

### Install dependencies

```sh
npm install
cd ios && bundle exec pod install && cd ..
```

### Run the app

```sh
# Start the Re.Pack dev server (replaces Metro)
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### Bundle for production

```sh
npm run bundle:ios
npm run bundle:android
```

## What is Re.Pack?

Re.Pack is a drop-in replacement for Metro that uses **Rspack** (or Webpack) to bundle your React Native app. It plugs into the React Native CLI — `react-native start` and `react-native bundle` use Re.Pack automatically via `react-native.config.js`.

## Advantages of Re.Pack

### 1. Module Federation (Micro-Frontends)

Different teams can own different tabs/features and deploy them independently. Each mini-app can be built, tested, and released without rebuilding the entire app.

### 2. Code Splitting

Split your bundle into smaller chunks loaded on demand. Users download only what they need, reducing initial load time.

### 3. Full Webpack/Rspack Ecosystem

Access thousands of loaders and plugins — SVG transforms, environment-specific configs, bundle analysis, custom asset pipelines, and more.

### 4. Faster Builds with Rspack

Rspack is up to 5x faster than Webpack for both cold builds and Hot Module Replacement, while maintaining full API compatibility.

### 5. Tree Shaking

Dead code elimination out of the box. Unused exports are removed from the final bundle, reducing app size.

### 6. Independent Deployment

With Module Federation, feature modules can be hosted remotely and loaded at runtime. Ship updates to individual features without going through app store review.

## Project Structure

```
src/
├── shell/                        # Host app (released to store)
│   └── AppNavigator.tsx          # Bottom tab bar — the app shell
│
└── modules/                      # Mini-apps (independently deployable)
    ├── home/
    │   ├── HomeStack.tsx         # Home tab stack navigator
    │   ├── HomeMainScreen.tsx
    │   └── HomeDetailScreen.tsx
    ├── explore/
    │   ├── ExploreStack.tsx      # Explore tab stack navigator
    │   ├── ExploreMainScreen.tsx
    │   └── ExploreDetailScreen.tsx
    └── settings/
        ├── SettingsStack.tsx     # Settings tab stack navigator
        ├── SettingsMainScreen.tsx
        └── SettingsDetailScreen.tsx

rspack.config.mjs                 # Re.Pack bundler configuration
react-native.config.js            # Hooks Re.Pack into RN CLI
```

## Key Files

- **`rspack.config.mjs`** — Rspack configuration with Re.Pack plugin, SWC loader for TS/JS transpilation, and asset transform rules.
- **`react-native.config.js`** — Registers Re.Pack's CLI commands so `react-native start` uses Rspack instead of Metro.

## When to Use Re.Pack

- Large apps with multiple teams needing independent deployments
- Apps that benefit from code splitting and lazy loading
- Projects requiring custom Webpack loaders or plugins
- Super-app / mini-app architectures
- When you need faster builds than Metro provides

---

## How Module Federation Enables Updates Without App Store Review

### Why It Works (The Technical Foundation)

React Native apps have a **two-layer architecture**:

1. **Native shell** — compiled iOS/Android binary (Objective-C/Swift/Java/Kotlin). This is what gets submitted to the App Store/Play Store.
2. **JavaScript bundle** — the actual UI logic, screens, business logic. This is interpreted at runtime by the JS engine (Hermes/JSC).

Apple and Google allow apps to download and execute JavaScript at runtime, as long as:
- The app's primary purpose doesn't change
- No new native code is introduced
- The user experience remains consistent with what was reviewed

This is explicitly permitted under Apple's App Store Review Guidelines §3.3.2 — apps may download and run interpreted code (JavaScript) as long as it doesn't change the app's primary purpose or create a store-within-a-store.

### How Module Federation Makes This Practical

With Module Federation, your app is split into:

- **Host app** (the shell) — released to the store. Contains React Native core, native modules, and the `ScriptManager` that knows how to fetch remote bundles.
- **Remote containers** (mini-apps) — JavaScript bundles hosted on a CDN/server. Each tab or feature is a separate container.

#### The Flow:

```
┌─────────────────────────────────────────────────────┐
│  App Store Binary (Host)                            │
│  - React Native runtime                            │
│  - Navigation shell (tab bar)                      │
│  - ScriptManager (knows where to fetch bundles)    │
│  - Shared dependencies (react, react-native)       │
└──────────────────────┬──────────────────────────────┘
                       │ At runtime, fetches:
                       ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  Home Tab    │  │  Explore Tab │  │ Settings Tab │
│  (CDN/S3)    │  │  (CDN/S3)    │  │  (CDN/S3)    │
│  v2.3.1      │  │  v1.8.0      │  │  v3.0.0      │
└──────────────┘  └──────────────┘  └──────────────┘
```

### The Procedure Step by Step

#### 1. Structure your app as Host + Remote Containers

**Host webpack config:**
```js
new Repack.plugins.ModuleFederationPlugin({
  name: 'host',
  shared: {
    react: { eager: true, singleton: true },
    'react-native': { eager: true, singleton: true },
  },
});
```

**Remote container (e.g., HomeTab) webpack config:**
```js
new Repack.plugins.ModuleFederationPlugin({
  name: 'homeTab',
  exposes: {
    './App': './src/App',  // what this container exports
  },
  shared: {
    react: { singleton: true },
    'react-native': { singleton: true },
  },
});
```

#### 2. Build each container independently

Each team builds their mini-app separately:
```sh
# Team A builds the Home tab
npx react-native bundle --platform ios --entry-file index.js
# Output: homeTab.container.bundle + chunks
```

#### 3. Upload containers to a CDN

Upload the built JS bundles to any hosting (S3, CloudFront, Azure Blob, your own server, or Zephyr Cloud):
```
https://cdn.yourapp.com/miniapps/homeTab/v2.3.1/homeTab.container.bundle
https://cdn.yourapp.com/miniapps/exploreTab/v1.8.0/exploreTab.container.bundle
```

#### 4. Host app fetches containers at runtime

In your host app's entry point:
```js
import { ScriptManager, Federated } from '@callstack/repack/client';

ScriptManager.shared.addResolver(async (scriptId, caller) => {
  const resolveURL = Federated.createURLResolver({
    containers: {
      homeTab: 'https://cdn.yourapp.com/miniapps/homeTab/latest/[name][ext]',
      exploreTab: 'https://cdn.yourapp.com/miniapps/exploreTab/latest/[name][ext]',
      settingsTab: 'https://cdn.yourapp.com/miniapps/settingsTab/latest/[name][ext]',
    },
  });

  const url = resolveURL(scriptId, caller);
  if (url) return { url };
});

// Load a container dynamically
const HomeApp = React.lazy(() => Federated.importModule('homeTab', './App'));
```

#### 5. Update without store review

When you want to ship a fix or new feature to the Home tab:

1. Team makes changes to the Home mini-app code
2. Build the container: produces new `homeTab.container.bundle`
3. Upload to CDN (replace `latest/` or use versioned path)
4. **Done.** Next time users open the app, `ScriptManager` fetches the new bundle

No binary change → no store submission → no review wait.

### What You CAN Update Without Review

- UI changes (new screens, layouts, styles)
- Business logic (calculations, validation, API calls)
- Bug fixes in JavaScript code
- New features that use only existing native modules
- Text, images, and assets

### What You CANNOT Update Without Review

- New native modules (camera, Bluetooth, new SDK)
- Changes to the native shell (new permissions, new native views)
- Changes that alter the app's primary purpose
- Adding new app capabilities that require entitlements

### Deployment Options

| Option | Description |
|--------|-------------|
| **Self-hosted (S3 + CloudFront)** | Upload bundles to S3, serve via CDN. Full control. |
| **Zephyr Cloud** | Managed platform with auto-resolution, versioning, rollbacks. One-line integration with Re.Pack. |
| **Custom server** | Your own API that returns bundle URLs based on app version, user segment, etc. |

### Version Management & Rollbacks

You control which version each user gets by changing what the resolver returns:

```js
// Could fetch version info from your backend
const versions = await fetch('https://api.yourapp.com/miniapp-versions');

ScriptManager.shared.addResolver(async (scriptId, caller) => {
  const resolveURL = Federated.createURLResolver({
    containers: {
      homeTab: `https://cdn.yourapp.com/miniapps/homeTab/${versions.homeTab}/[name][ext]`,
    },
  });
  // ...
});
```

This enables:
- **Instant rollbacks** — point the URL back to a previous version
- **A/B testing** — serve different versions to different user segments
- **Gradual rollouts** — 10% of users get v2, 90% stay on v1
- **Per-platform versions** — iOS gets v2.1, Android stays on v2.0

### Summary

The key insight: **the native binary you submit to the store is just a shell**. It contains React Native, the tab bar, and the logic to fetch JavaScript bundles from your server. The actual feature code lives on your CDN and can be swapped at any time. Apple/Google allow this because you're not changing native code — you're just loading different JavaScript, which is explicitly permitted for interpreted code.
