import React

@objc(ExploreNativeViewManager)
class ExploreNativeViewManager: RCTViewManager {
  override func view() -> UIView! {
    return ExploreNativeView()
  }

  override static func requiresMainQueueSetup() -> Bool { return true }
}
