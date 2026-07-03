# Re.Pack — Why and How

## What is Re.Pack?

Re.Pack is a drop-in replacement for Metro that uses **Rspack** (or Webpack) to bundle your React Native app. It plugs into the React Native CLI — `react-native start` and `react-native bundle` use Re.Pack automatically via `react-native.config.js`.

## How It Works in This Project

Two files make Re.Pack the bundler:

### `react-native.config.js`

```js
module.exports = {
  commands: require('@callstack/repack/commands/rspack'),
};
```

This registers Re.Pack's `start` and `bundle` commands with the React Native CLI.

### `rspack.config.mjs`

The Rspack configuration with:
- **SWC loader** — transpiles TypeScript/JSX via `@callstack/repack/babel-swc-loader`
- **Asset transform rules** — handles images, fonts, and other assets
- **RepackPlugin** — integrates Re.Pack's dev server, HMR, and bundle output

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

## When to Use Re.Pack

- Large apps with multiple teams needing independent deployments
- Apps that benefit from code splitting and lazy loading
- Projects requiring custom Webpack loaders or plugins
- Super-app / mini-app architectures
- When you need faster builds than Metro provides

## When NOT to Use Re.Pack

- Small apps with a single team (Metro is simpler)
- Projects that don't need code splitting or Module Federation
- When you want zero configuration (Metro works out of the box with Expo)
