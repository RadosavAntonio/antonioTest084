import {requireNativeComponent, ViewStyle} from 'react-native';

interface NativeViewProps {
  style?: ViewStyle;
}

/**
 * Native views registered via StoreObserverPackage.
 *
 * These views are rendered entirely in native code (Swift/Kotlin) and
 * reactively observe Redux state changes pushed from the nativeBridgeMiddleware.
 *
 * Data flow:
 *   RN Redux action → nativeBridgeMiddleware → StoreObserverModule.updateState()
 *     → iOS: NotificationCenter post → native UIView updates
 *     → Android: companion object listeners → native View updates
 */
export const HomeNativeView = requireNativeComponent<NativeViewProps>('HomeNativeView');
export const ExploreNativeView = requireNativeComponent<NativeViewProps>('ExploreNativeView');
export const SettingsNativeView = requireNativeComponent<NativeViewProps>('SettingsNativeView');
