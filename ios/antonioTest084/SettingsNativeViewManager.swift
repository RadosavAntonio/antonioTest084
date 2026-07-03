import React

@objc(SettingsNativeViewManager)
class SettingsNativeViewManager: RCTViewManager {
  override func view() -> UIView! { return SettingsNativeView() }
  override static func requiresMainQueueSetup() -> Bool { return true }
}
