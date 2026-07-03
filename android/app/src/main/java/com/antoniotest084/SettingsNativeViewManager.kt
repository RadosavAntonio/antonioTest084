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

class SettingsNativeViewManager(private val reactContext: ReactApplicationContext) :
    SimpleViewManager<LinearLayout>() {

    override fun getName() = "SettingsNativeView"

    override fun createViewInstance(context: ThemedReactContext): LinearLayout {
        val layout = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#F5EEFF"))
            setPadding(24, 16, 24, 16)
        }
        val title = TextView(context).apply {
            text = "🤖 NATIVE VIEW - Settings (Android)"
            textSize = 15f
            gravity = Gravity.CENTER
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.parseColor("#7B2FBE"))
        }
        val counter = TextView(context).apply {
            text = "Counter: 0"
            textSize = 14f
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
        layout.addView(apiLabel)

        StoreObserverModule.addListener { key, value ->
            when (key) {
                "counters" -> {
                    try {
                        val json = JSONObject(value)
                        val c = json.getInt("settings")
                        layout.post { counter.text = "Settings Counter: $c" }
                    } catch (_: Exception) {}
                }
                "apiData" -> {
                    try {
                        val json = JSONObject(value)
                        val keys = json.keys()
                        while (keys.hasNext()) {
                            val k = keys.next()
                            if (k.contains("getRandomFact")) {
                                val obj = json.getJSONObject(k)
                                val text = obj.getString("text")
                                val display = if (text.length > 80) text.substring(0, 80) + "..." else text
                                layout.post { apiLabel.text = "💡 $display" }
                            }
                        }
                    } catch (_: Exception) {}
                }
            }
        }
        return layout
    }
}
