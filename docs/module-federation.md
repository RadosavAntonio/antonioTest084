# Module Federation — OTA Updates Without App Store Review

## Why It Works (The Technical Foundation)

React Native apps have a **two-layer architecture**:

1. **Native shell** — compiled iOS/Android binary (Objective-C/Swift/Java/Kotlin). This is what gets submitted to the App Store/Play Store.
2. **JavaScript bundle** — the actual UI logic, screens, business logic. This is interpreted at runtime by the JS engine (Hermes/JSC).

Apple and Google allow apps to download and execute JavaScript at runtime, as long as:
- The app's primary purpose doesn't change
- No new native code is introduced
- The user experience remains consistent with what was reviewed

This is explicitly permitted under **Apple's App Store Review Guidelines §3.3.2** — apps may download and run interpreted code (JavaScript) as long as it doesn't change the app's primary purpose or create a store-within-a-store.

## How Module Federation Makes This Practical

With Module Federation, your app is split into:

- **Host app** (the shell) — released to the store. Contains React Native core, native modules, and the `ScriptManager` that knows how to fetch remote bundles.
- **Remote containers** (mini-apps) — JavaScript bundles hosted on a CDN/server. Each tab or feature is a separate container.

### The Flow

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

## The Procedure Step by Step

### Step 1: Structure Your App as Host + Remote Containers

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

Key rules:
- `react` and `react-native` must be `eager` and `singleton` in the host (React Native requires synchronous initialization)
- Remote containers share these dependencies — they are NOT bundled into each container
- Each container declares what it `exposes` (its public API)

### Step 2: Build Each Container Independently

Each team builds their mini-app separately:
```sh
# Team A builds the Home tab
npx react-native bundle --platform ios --entry-file index.js
# Output: homeTab.container.bundle + chunks
```

Each container produces:
- A `.container.bundle` file (the entry point)
- Optional `.chunk.bundle` files (code-split pieces)

### Step 3: Upload Containers to a CDN

Upload the built JS bundles to any hosting:
```
https://cdn.yourapp.com/miniapps/homeTab/v2.3.1/homeTab.container.bundle
https://cdn.yourapp.com/miniapps/exploreTab/v1.8.0/exploreTab.container.bundle
https://cdn.yourapp.com/miniapps/settingsTab/v3.0.0/settingsTab.container.bundle
```

Options:
- **AWS S3 + CloudFront** — most common, full control
- **Azure Blob Storage + CDN**
- **Zephyr Cloud** — managed platform with auto-resolution and rollbacks
- **Your own server** — custom logic for versioning, A/B testing, etc.

### Step 4: Host App Fetches Containers at Runtime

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

The `ScriptManager` handles:
- Downloading the container bundle from the CDN
- Evaluating the JavaScript in the React Native runtime
- Caching bundles locally for offline use

### Step 5: Update Without Store Review

When you want to ship a fix or new feature to the Home tab:

1. Team makes changes to the Home mini-app code
2. Build the container: produces new `homeTab.container.bundle`
3. Upload to CDN (replace `latest/` or use versioned path)
4. **Done.** Next time users open the app, `ScriptManager` fetches the new bundle

**No binary change → no store submission → no review wait.**

## What You CAN Update Without Review

- UI changes (new screens, layouts, styles)
- Business logic (calculations, validation, API calls)
- Bug fixes in JavaScript code
- New features that use only existing native modules
- Text, images, and assets
- Navigation flows within a module
- Redux state logic and API endpoints

## What You CANNOT Update Without Review

- New native modules (camera, Bluetooth, new SDK)
- Changes to the native shell (new permissions, new native views)
- Changes that alter the app's primary purpose
- Adding new app capabilities that require entitlements
- New native dependencies (pods/gradle dependencies)

## Deployment Options

| Option | Description | Pros | Cons |
|--------|-------------|------|------|
| **Self-hosted (S3 + CloudFront)** | Upload bundles to S3, serve via CDN | Full control, cheap at scale | Manual versioning/rollback |
| **Zephyr Cloud** | Managed platform for Re.Pack | Auto-resolution, versioning, rollbacks, one-line setup | Third-party dependency |
| **Custom server** | Your own API returns bundle URLs | Maximum flexibility (A/B, user segments) | Most engineering effort |

## Version Management & Rollbacks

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
- **User-segment targeting** — beta users get bleeding edge, stable users get last release

## Summary

The key insight: **the native binary you submit to the store is just a shell**. It contains React Native, the tab bar, and the logic to fetch JavaScript bundles from your server. The actual feature code lives on your CDN and can be swapped at any time. Apple/Google allow this because you're not changing native code — you're just loading different JavaScript, which is explicitly permitted for interpreted code.
