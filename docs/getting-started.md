# Getting Started

## Prerequisites

- Node.js >= 22.11.0
- React Native 0.84
- Xcode (for iOS) or Android Studio (for Android)
- CocoaPods (iOS)

## Install Dependencies

```sh
npm install
cd ios && bundle exec pod install && cd ..
```

## Run the App

### Development Server (Re.Pack replaces Metro)

```sh
npm start
```

This starts the Re.Pack dev server powered by Rspack. It supports Hot Module Replacement (HMR) and is up to 5x faster than Webpack-based setups.

### iOS

```sh
npm run ios
```

### Android

```sh
npm run android
```

## Bundle for Production

```sh
npm run bundle:ios
npm run bundle:android
```

These commands invoke `react-native bundle` which Re.Pack intercepts via `react-native.config.js`, producing optimized bundles with tree shaking and minification.

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start Re.Pack dev server (replaces Metro) |
| `npm run ios` | Build and run on iOS simulator |
| `npm run android` | Build and run on Android emulator |
| `npm run bundle:ios` | Production bundle for iOS |
| `npm run bundle:android` | Production bundle for Android |
| `npm run lint` | Run ESLint |
| `npm test` | Run Jest tests |
