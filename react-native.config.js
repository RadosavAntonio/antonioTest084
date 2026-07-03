module.exports = {
  commands: require('@callstack/repack/commands/rspack'),
  project: {
    ios: {},
    android: {},
  },
  // Register legacy Paper ViewManagers so the New Architecture interop layer
  // can render them via Fabric without a full migration.
  unstable_reactLegacyComponentNames: [
    'HomeNativeView',
    'ExploreNativeView',
    'SettingsNativeView',
  ],
};
