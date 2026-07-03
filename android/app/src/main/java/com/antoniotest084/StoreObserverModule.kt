package com.antoniotest084

import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

class StoreObserverModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        private val listeners = mutableListOf<(String, String) -> Unit>()
        private val latestStateStore = mutableMapOf<String, String>()
        fun addListener(listener: (String, String) -> Unit) { listeners.add(listener) }
        fun currentStateValue(key: String): String? = latestStateStore[key]
    }

    private val stateStore = mutableMapOf<String, String>()

    override fun getName() = "StoreObserverModule"

    @ReactMethod
    fun updateState(key: String, value: String) {
        stateStore[key] = value
        latestStateStore[key] = value
        val params = Arguments.createMap().apply {
            putString("key", key)
            putString("value", value)
        }
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("onStateChange", params)
        listeners.forEach { it(key, value) }
    }

    @ReactMethod
    fun getState(key: String, promise: Promise) {
        promise.resolve(stateStore[key] ?: "")
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}
}
