import Reactotron from 'reactotron-react-native';
import {reactotronRedux} from 'reactotron-redux';

const reactotron = Reactotron.configure({name: 'antonioTest084'})
  .useReactNative({
    asyncStorage: false, // we use @react-native-async-storage
    networking: {ignoreUrls: /symbolicate/},
    editor: false,
    errors: {veto: () => false},
    overlay: false,
  })
  .use(reactotronRedux())
  .connect();

// Clear on every app load in dev
if (__DEV__) {
  reactotron.clear?.();
}

export default reactotron;
