package com.antoniotest084

import android.graphics.Color
import android.graphics.Typeface
import android.view.Gravity
import android.widget.LinearLayout
import android.widget.TextView
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import org.json.JSONObject

class ExploreNativeViewManager(private val reactContext: ReactApplicationContext) :
    SimpleViewManager<LinearLayout>() {

    override fun getName() = "ExploreNativeView"

    override fun createViewInstance(context: ThemedReactContext): LinearLayout {
        val layout = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#E8F8E8"))
            setPadding(24, 16, 24, 16)
        }
        val title = TextView(context).apply {
            text = "🤖 NATIVE VIEW - Explore (Android)"
            textSize = 15f
            gravity = Gravity.CENTER
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.parseColor("#1B8C1B"))
        }
        val counter = TextView(context).apply {
            text = "Counter: 0"
            textSize = 14f
            gravity = Gravity.CENTER
            setTextColor(Color.DKGRAY)
        }
        val nameLabel = TextView(context).apply {
            text = "Typed name: michael"
            textSize = 13f
            gravity = Gravity.CENTER
            setTextColor(Color.DKGRAY)
        }
        val apiLabel = TextView(context).apply {
            text = "Waiting for API data..."
            textSize = 12f
            gravity = Gravity.CENTER
            setTextColor(Color.GRAY)
            maxLines = 3
        }
        layout.addView(title)
        layout.addView(counter)
        layout.addView(nameLabel)
        layout.addView(apiLabel)

        var latestName = ""

        fun applyState(key: String, value: String) {
            when (key) {
                "counters" -> {
                    try {
                        val json = JSONObject(value)
                        val c = json.getInt("explore")
                        layout.post { counter.text = "Explore Counter: $c" }
                    } catch (_: Exception) {}
                }
                "exploreName" -> {
                    val nextName = value.trim()
                    val didChange = nextName != latestName
                    latestName = nextName
                    layout.post {
                        nameLabel.text = if (latestName.isEmpty()) "Typed name: -" else "Typed name: $latestName"
                        if (didChange) {
                            apiLabel.text = "Waiting for API data..."
                        }
                    }
                }
                "apiData" -> {
                    try {
                        val json = JSONObject(value)
                        val keys = json.keys()
                        while (keys.hasNext()) {
                            val k = keys.next()
                            if (k.contains("getAgePrediction")) {
                                val obj = json.getJSONObject(k)
                                val name = obj.getString("name")
                                if (latestName.isNotEmpty() && !name.equals(latestName, ignoreCase = true)) {
                                    continue
                                }
                                val age = if (obj.isNull("age")) "unknown" else obj.getInt("age").toString()
                                layout.post { apiLabel.text = "👤 $name → predicted age: $age" }
                            }
                        }
                    } catch (_: Exception) {}
                }
                "apiErrors" -> {
                    try {
                        val json = JSONObject(value)
                        val keys = json.keys()
                        while (keys.hasNext()) {
                            val k = keys.next()
                            if (k.contains("getAgePrediction")) {
                                val obj = json.getJSONObject(k)
                                val originalArgs = obj.optString("originalArgs", "")
                                if (
                                    latestName.isNotEmpty() &&
                                    originalArgs.isNotEmpty() &&
                                    !originalArgs.equals(latestName, ignoreCase = true)
                                ) {
                                    continue
                                }
                                val error = obj.optJSONObject("error")
                                val status = error?.opt("status")
                                val message = if (status == 429) {
                                    "Agify API rate limit reached"
                                } else if (status != null) {
                                    "Agify API error ($status)"
                                } else {
                                    "Age prediction unavailable"
                                }
                                layout.post { apiLabel.text = message }
                            }
                        }
                    } catch (_: Exception) {}
                }
            }
        }

        StoreObserverModule.currentStateValue("counters")?.let { applyState("counters", it) }
        StoreObserverModule.currentStateValue("exploreName")?.let { applyState("exploreName", it) }
        StoreObserverModule.currentStateValue("apiData")?.let { applyState("apiData", it) }
        StoreObserverModule.currentStateValue("apiErrors")?.let { applyState("apiErrors", it) }

        StoreObserverModule.addListener { key, value ->
            applyState(key, value)
        }
        return layout
    }
}
