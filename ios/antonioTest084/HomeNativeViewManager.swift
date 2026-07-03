import React

@objc(HomeNativeViewManager)
class HomeNativeViewManager: RCTViewManager {
  override func view() -> UIView! {
    return HomeNativeView()
  }

  override static func requiresMainQueueSetup() -> Bool { return true }
}
