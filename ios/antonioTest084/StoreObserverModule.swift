import Foundation
import React

@objc(StoreObserverModule)
class StoreObserverModule: RCTEventEmitter {

  private static var latestStateStore: [String: String] = [:]
  private var stateStore: [String: String] = [:]
  private var hasListeners = false

  @objc static func currentStateValue(for key: String) -> String? {
    latestStateStore[key]
  }

  override init() {
    super.init()
    NotificationCenter.default.addObserver(
      self,
      selector: #selector(handleSettingsNativeBack),
      name: NSNotification.Name("SettingsNativeBack"),
      object: nil
    )
  }

  deinit {
    NotificationCenter.default.removeObserver(self)
  }

  override static func requiresMainQueueSetup() -> Bool { return false }

  override func supportedEvents() -> [String]! {
    return ["onStateChange", "SettingsNativeBack"]
  }

  override func startObserving() {
    hasListeners = true
  }

  override func stopObserving() {
    hasListeners = false
  }

  @objc func updateState(_ key: String, value: String) {
    stateStore[key] = value
    StoreObserverModule.latestStateStore[key] = value
    if hasListeners {
      sendEvent(withName: "onStateChange", body: ["key": key, "value": value])
    }
    // Post notification so native views can observe
    NotificationCenter.default.post(
      name: NSNotification.Name("RNStateChange"),
      object: nil,
      userInfo: ["key": key, "value": value]
    )
  }

  @objc func getState(_ key: String, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    resolve(stateStore[key] ?? "")
  }

  @objc private func handleSettingsNativeBack() {
    if hasListeners {
      sendEvent(withName: "SettingsNativeBack", body: nil)
    }
  }
}
