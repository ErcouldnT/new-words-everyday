package com.ercode.newwordseveryday

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import org.json.JSONObject
import org.json.JSONArray
import java.util.Calendar
import java.io.File

class NewWordsWidget : AppWidgetProvider() {

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        // There may be multiple widgets active, so update all of them
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onEnabled(context: Context) {
        // Enter relevant functionality for when the first widget is created
    }

    override fun onDisabled(context: Context) {
        // Enter relevant functionality for when the last widget is disabled
    }
}

internal fun updateAppWidget(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int) {
    // Construct the RemoteViews object
    val views = RemoteViews(context.packageName, R.layout.new_words_widget)

    // Load data from Shared Preferences
    // We used 'NewWordsEverydayWidgetParams' in the React Native code
    val prefs = context.getSharedPreferences("NewWordsEverydayWidgetParams", Context.MODE_PRIVATE)
    val allWordsJson = prefs.getString("allWords", null)
    val dailyWordJson = prefs.getString("dailyWord", null)

    var russian = "No Data"
    var turkish = "Waiting..."

    // 1. Try to load ALL words (Smart Widget logic)
    if (allWordsJson != null) {
        try {
            val jsonArray = JSONArray(allWordsJson)
            if (jsonArray.length() > 0) {
                val calendar = Calendar.getInstance()
                val dayOfYear = calendar.get(Calendar.DAY_OF_YEAR)
                val wordIndex = (dayOfYear - 1) % jsonArray.length()
                
                val wordObject = jsonArray.getJSONObject(wordIndex)
                russian = wordObject.getString("russian")
                turkish = wordObject.getString("turkish")
            }
        } catch (e: Exception) {
            russian = "Error All"
            turkish = e.message ?: "Unknown"
        }
    } 
    // 2. Fallback to single daily word
    else if (dailyWordJson != null) {
        try {
            val json = JSONObject(dailyWordJson)
            russian = json.getString("russian")
            turkish = json.getString("turkish")
        } catch (e: Exception) {
            russian = "Error Single"
            turkish = "Load Failed"
        }
    } else {
        russian = "Привет"
        turkish = "Merhaba"
    }

    views.setTextViewText(R.id.appwidget_text_russian, russian)
    views.setTextViewText(R.id.appwidget_text_turkish, turkish)

    // Create an Intent to launch the MainActivity
    val intent = Intent(context, MainActivity::class.java)
    val pendingIntent = PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

    appWidgetManager.updateAppWidget(appWidgetId, views)
}
