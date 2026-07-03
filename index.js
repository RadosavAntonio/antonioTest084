/**
 * @format
 */

// RN 0.84 runs Fabric by default, but our custom native views still use
// legacy Paper ViewManagers. Register the legacy event callable that native
// can invoke during startup without loading the whole Paper renderer.
require('react-native/Libraries/Core/registerCallableModule').default(
  'RCTEventEmitter',
  {
    receiveEvent() {},
    receiveTouches() {},
  },
);

if (__DEV__) {
  require('./src/devtools/ReactotronConfig');
}

const {AppRegistry} = require('react-native');
const App = require('./App').default;
const {name: appName} = require('./app.json');

AppRegistry.registerComponent(appName, () => App);
