import {
  LauncherApp,
  LauncherSettings,
  ROW_SPACING_MAX,
  ROW_SPACING_MIN,
  TEXT_SIZE_MAX,
  TEXT_SIZE_MIN,
} from '../types/launcher';

export interface AndroidProjectFile {
  path: string;
  label: string;
  content: string;
}

function escapeKotlinString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function generateAndroidProjectFiles(
  settings: LauncherSettings
): AndroidProjectFile[] {
  const visibleApps = settings.apps.filter((app) => app.visible);

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Required on Android 11+ (API 30) to list all apps installed via Play Store, F-Droid, etc. -->
    <uses-permission
        android:name="android.permission.QUERY_ALL_PACKAGES"
        tools:ignore="QueryAllPackagesPermission" />

    <queries>
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
    </queries>

    <application
        android:allowBackup="true"
        android:label="v0iD_launcher"
        android:supportsRtl="true"
        android:theme="@style/Theme.VoidLauncher">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:stateNotNeeded="true"
            android:excludeFromRecents="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".SettingsActivity"
            android:exported="false"
            android:label="Launcher Settings"
            android:windowSoftInputMode="adjustResize" />
    </application>
</manifest>
`;

  const rootBuildGradleKts = `plugins {
    id("com.android.application") version "8.2.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.22" apply false
}
`;

  const settingsGradleKts = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "v0iD_launcher"
include(":app")
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
`;

  const appBuildGradleKts = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.v0id.launcher"
    compileSdk = 30

    defaultConfig {
        applicationId = "com.v0id.launcher"
        minSdk = 21
        targetSdk = 30
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_1_8
        targetCompatibility = JavaVersion.VERSION_1_8
    }

    kotlinOptions {
        jvmTarget = "1.8"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.6.0")
    implementation("androidx.appcompat:appcompat:1.3.1")
}
`;

  const themesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources xmlns:tools="http://schemas.android.com/tools">
    <style name="Theme.VoidLauncher" parent="Theme.AppCompat.NoActionBar">
        <item name="android:windowBackground">@android:color/black</item>
        <item name="android:statusBarColor">@android:color/black</item>
        <item name="android:navigationBarColor">@android:color/black</item>
        <item name="android:windowLightStatusBar" tools:targetApi="m">false</item>
        <item name="android:textColor">@android:color/white</item>
    </style>
</resources>
`;

  const defaultAppsKotlin = visibleApps
    .map((app: LauncherApp) => {
      const display = escapeKotlinString(app.name);
      const pkg = escapeKotlinString(app.packageName);
      return `            LauncherItem("${display}", "${pkg}")`;
    })
    .join(',\n');

  const launcherStoreKt = `package com.v0id.launcher

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

object LauncherStore {
    private const val PREFS_NAME = "v0id_launcher_prefs"
    private const val KEY_ITEMS = "items_json"
    private const val KEY_TEXT_SIZE_SP = "text_size_sp"
    private const val KEY_ROW_SPACING_DP = "row_spacing_dp"

    const val TEXT_SIZE_MIN_SP = ${TEXT_SIZE_MIN}
    const val TEXT_SIZE_MAX_SP = ${TEXT_SIZE_MAX}
    const val ROW_SPACING_MIN_DP = ${ROW_SPACING_MIN}
    const val ROW_SPACING_MAX_DP = ${ROW_SPACING_MAX}

    data class LauncherItem(
        val name: String,
        val packageName: String
    )

    data class HomeConfig(
        val items: List<LauncherItem>,
        val textSizeSp: Int,
        val rowSpacingDp: Int
    )

    private fun seedItems(): List<LauncherItem> = listOf(
${defaultAppsKotlin}
    )

    fun load(context: Context): HomeConfig {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val rawJson = prefs.getString(KEY_ITEMS, null)
        val items = if (rawJson != null) {
            parseItems(rawJson)
        } else {
            seedItems()
        }

        val textSizeSp = prefs.getInt(KEY_TEXT_SIZE_SP, ${settings.textSize})
            .coerceIn(TEXT_SIZE_MIN_SP, TEXT_SIZE_MAX_SP)
        val rowSpacingDp = prefs.getInt(KEY_ROW_SPACING_DP, ${settings.rowSpacing})
            .coerceIn(ROW_SPACING_MIN_DP, ROW_SPACING_MAX_DP)

        return HomeConfig(
            items = items,
            textSizeSp = textSizeSp,
            rowSpacingDp = rowSpacingDp
        )
    }

    fun save(context: Context, config: HomeConfig) {
        val arr = JSONArray()
        config.items.forEach { item ->
            val obj = JSONObject()
            obj.put("name", item.name)
            obj.put("packageName", item.packageName)
            arr.put(obj)
        }
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putString(KEY_ITEMS, arr.toString())
            .putInt(KEY_TEXT_SIZE_SP, config.textSizeSp.coerceIn(TEXT_SIZE_MIN_SP, TEXT_SIZE_MAX_SP))
            .putInt(KEY_ROW_SPACING_DP, config.rowSpacingDp.coerceIn(ROW_SPACING_MIN_DP, ROW_SPACING_MAX_DP))
            .apply()
    }

    private fun parseItems(raw: String): List<LauncherItem> {
        return try {
            val arr = JSONArray(raw)
            val result = mutableListOf<LauncherItem>()
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                val name = obj.optString("name").trim()
                val pkg = obj.optString("packageName").trim()
                if (name.isNotEmpty() && pkg.isNotEmpty()) {
                    result.add(LauncherItem(name, pkg))
                }
            }
            result
        } catch (_: Exception) {
            seedItems()
        }
    }
}
`;

  const mainActivityKt = `package com.v0id.launcher

import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.ImageButton
import android.widget.LinearLayout
import android.widget.RelativeLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    private lateinit var appsContainer: LinearLayout

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(buildHomeScreen())
    }

    override fun onResume() {
        super.onResume()
        renderApps(LauncherStore.load(this))
    }

    override fun onBackPressed() {
        // Keep home screen pinned when acting as Android launcher
    }

    private fun buildHomeScreen(): View {
        val root = RelativeLayout(this).apply {
            setBackgroundColor(Color.BLACK)
            setPadding(dp(24), dp(20), dp(18), dp(24))
        }

        val topBar = RelativeLayout(this).apply {
            id = View.generateViewId()
        }

        val gearButton = ImageButton(this).apply {
            setImageResource(android.R.drawable.ic_menu_preferences)
            setColorFilter(Color.WHITE)
            setBackgroundColor(Color.TRANSPARENT)
            contentDescription = "Settings"
            minimumWidth = dp(48)
            minimumHeight = dp(48)
            setOnClickListener {
                startActivity(Intent(this@MainActivity, SettingsActivity::class.java))
            }
        }
        topBar.addView(
            gearButton,
            RelativeLayout.LayoutParams(dp(48), dp(48)).apply {
                addRule(RelativeLayout.ALIGN_PARENT_END)
                addRule(RelativeLayout.CENTER_VERTICAL)
            }
        )

        root.addView(
            topBar,
            RelativeLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply {
                addRule(RelativeLayout.ALIGN_PARENT_TOP)
            }
        )

        // Scrollable single column: pure white text on pure black background, left aligned
        appsContainer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_VERTICAL or Gravity.START
            setPadding(0, dp(8), 0, dp(8))
        }

        val scrollView = ScrollView(this).apply {
            isFillViewport = true
            isVerticalScrollBarEnabled = false
            addView(
                appsContainer,
                ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                )
            )
        }

        root.addView(
            scrollView,
            RelativeLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            ).apply {
                addRule(RelativeLayout.BELOW, topBar.id)
            }
        )

        return root
    }

    private fun renderApps(config: LauncherStore.HomeConfig) {
        appsContainer.removeAllViews()

        if (config.items.isEmpty()) {
            val emptyLabel = TextView(this).apply {
                text = "No apps selected. Tap settings to pick installed apps."
                setTextColor(Color.WHITE)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
                gravity = Gravity.START
            }
            appsContainer.addView(emptyLabel)
            return
        }

        val fontSizeSp = config.textSizeSp.toFloat()
        val spacingDp = config.rowSpacingDp

        config.items.forEachIndexed { index, item ->
            val tv = createAppTextView(item, fontSizeSp)
            val lp = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply {
                if (index < config.items.size - 1) {
                    bottomMargin = dp(spacingDp)
                }
            }
            tv.layoutParams = lp
            appsContainer.addView(tv)
        }
    }

    private fun createAppTextView(
        item: LauncherStore.LauncherItem,
        fontSizeSp: Float
    ): TextView {
        return TextView(this).apply {
            text = item.name
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, fontSizeSp)
            typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
            gravity = Gravity.START or Gravity.CENTER_VERTICAL
            maxLines = 1
            ellipsize = TextUtils.TruncateAt.END
            setPadding(0, dp(2), 0, dp(2))
            isClickable = true
            isFocusable = true
            setOnClickListener { launchApp(item) }
        }
    }

    private fun launchApp(item: LauncherStore.LauncherItem) {
        try {
            val intent = packageManager.getLaunchIntentForPackage(item.packageName)
            if (intent != null) {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(intent)
            } else {
                Toast.makeText(this, "\${item.name} is not installed", Toast.LENGTH_SHORT).show()
            }
        } catch (_: Exception) {
            Toast.makeText(this, "Could not open \${item.name}", Toast.LENGTH_SHORT).show()
        }
    }

    private fun dp(value: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics
        ).toInt()
    }
}
`;

  const settingsActivityKt = `package com.v0id.launcher

import android.content.Intent
import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.provider.Settings
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.SeekBar
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class SettingsActivity : AppCompatActivity() {

    private lateinit var config: LauncherStore.HomeConfig
    private lateinit var contentScroll: ScrollView
    private lateinit var appsTabBtn: Button
    private lateinit var displayTabBtn: Button
    private var activeTab: String = "apps"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        config = LauncherStore.load(this)
        setContentView(buildRoot())
        renderTab()
    }

    private fun buildRoot(): LinearLayout {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.BLACK)
        }

        // Two-tab bar: Apps | Display
        val tabBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dp(18), dp(16), dp(18), dp(10))
        }
        appsTabBtn = tabButton("Apps") {
            activeTab = "apps"
            renderTab()
        }.apply {
            layoutParams = LinearLayout.LayoutParams(0, dp(40), 1f).apply {
                marginEnd = dp(4)
            }
        }
        displayTabBtn = tabButton("Display") {
            activeTab = "display"
            renderTab()
        }.apply {
            layoutParams = LinearLayout.LayoutParams(0, dp(40), 1f).apply {
                marginStart = dp(4)
            }
        }
        tabBar.addView(appsTabBtn)
        tabBar.addView(displayTabBtn)
        root.addView(tabBar)

        contentScroll = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                0,
                1f
            )
        }
        root.addView(contentScroll)

        return root
    }

    private fun renderTab() {
        styleTab(appsTabBtn, activeTab == "apps")
        styleTab(displayTabBtn, activeTab == "display")

        contentScroll.removeAllViews()
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(4), dp(18), dp(28))
        }

        if (activeTab == "apps") {
            renderAppsList(container)
        } else {
            renderDisplayControls(container)
        }

        contentScroll.addView(container)
    }

    private fun renderAppsList(container: LinearLayout) {
        val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }
        val installed = packageManager.queryIntentActivities(mainIntent, 0)
            .filter { it.activityInfo.packageName != packageName }
            .distinctBy { it.activityInfo.packageName }
            .map {
                LauncherStore.LauncherItem(
                    name = it.loadLabel(packageManager).toString(),
                    packageName = it.activityInfo.packageName
                )
            }
            .sortedBy { it.name.lowercase() }

        if (installed.isEmpty()) {
            container.addView(TextView(this).apply {
                text = "No installed apps found."
                setTextColor(Color.WHITE)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
                setPadding(0, dp(12), 0, dp(12))
            })
            return
        }

        installed.forEachIndexed { index, app ->
            val row = TextView(this).apply {
                text = app.name
                setTextSize(TypedValue.COMPLEX_UNIT_SP, config.textSizeSp.toFloat())
                typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
                maxLines = 1
                ellipsize = TextUtils.TruncateAt.END
                gravity = Gravity.CENTER_VERTICAL or Gravity.START
                setPadding(dp(12), dp(4), dp(12), dp(4))
                layoutParams = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                ).apply {
                    if (index < installed.size - 1) {
                        bottomMargin = dp(config.rowSpacingDp)
                    }
                }
            }

            fun applyHighlight() {
                val selected = config.items.any { it.packageName == app.packageName }
                val bg = GradientDrawable().apply {
                    cornerRadius = dp(8).toFloat()
                    setColor(if (selected) Color.WHITE else Color.BLACK)
                }
                row.background = bg
                row.setTextColor(if (selected) Color.BLACK else Color.WHITE)
            }

            applyHighlight()

            row.setOnClickListener {
                val exists = config.items.any { it.packageName == app.packageName }
                val nextItems = if (exists) {
                    config.items.filterNot { it.packageName == app.packageName }
                } else {
                    config.items + app
                }
                updateConfig(config.copy(items = nextItems))
                applyHighlight()
            }

            container.addView(row)
        }
    }

    private fun renderDisplayControls(container: LinearLayout) {
        container.addView(
            sliderRow(
                label = "App Text Size",
                unit = "sp",
                minVal = LauncherStore.TEXT_SIZE_MIN_SP,
                maxVal = LauncherStore.TEXT_SIZE_MAX_SP,
                initialVal = config.textSizeSp
            ) { value ->
                updateConfig(config.copy(textSizeSp = value))
            }
        )

        container.addView(
            sliderRow(
                label = "Row Spacing",
                unit = "dp",
                minVal = LauncherStore.ROW_SPACING_MIN_DP,
                maxVal = LauncherStore.ROW_SPACING_MAX_DP,
                initialVal = config.rowSpacingDp
            ) { value ->
                updateConfig(config.copy(rowSpacingDp = value))
            }
        )

        container.addView(View(this).apply {
            layoutParams = LinearLayout.LayoutParams(1, dp(16))
        })

        container.addView(solidButton("Set Default Home App") {
            try {
                startActivity(Intent(Settings.ACTION_HOME_SETTINGS))
            } catch (_: Exception) {
                startActivity(Intent(Settings.ACTION_SETTINGS))
            }
        })
    }

    private fun sliderRow(
        label: String,
        unit: String,
        minVal: Int,
        maxVal: Int,
        initialVal: Int,
        onChanged: (Int) -> Unit
    ): LinearLayout {
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, dp(8), 0, dp(12))
        }
        val top = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        top.addView(TextView(this).apply {
            text = label
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
        })
        val valueView = TextView(this).apply {
            text = "\${initialVal}\${unit}"
            setTextColor(Color.parseColor("#CCFFFFFF"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
        }
        top.addView(valueView)

        val seekBar = SeekBar(this).apply {
            max = maxVal - minVal
            progress = (initialVal - minVal).coerceIn(0, maxVal - minVal)
            progressTintList = ColorStateList.valueOf(Color.WHITE)
            thumbTintList = ColorStateList.valueOf(Color.WHITE)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                    val value = minVal + progress
                    valueView.text = "\${value}\${unit}"
                    if (fromUser) onChanged(value)
                }
                override fun onStartTrackingTouch(sb: SeekBar?) {}
                override fun onStopTrackingTouch(sb: SeekBar?) {}
            })
        }

        box.addView(top)
        box.addView(seekBar)
        return box
    }

    private fun tabButton(label: String, onClick: () -> Unit): Button {
        return Button(this).apply {
            text = label
            isAllCaps = false
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            setOnClickListener { onClick() }
        }
    }

    private fun styleTab(btn: Button, active: Boolean) {
        btn.background = GradientDrawable().apply {
            cornerRadius = dp(8).toFloat()
            setColor(if (active) Color.WHITE else Color.parseColor("#141414"))
        }
        btn.setTextColor(if (active) Color.BLACK else Color.parseColor("#B3FFFFFF"))
    }

    private fun solidButton(label: String, onClick: () -> Unit): Button {
        return Button(this).apply {
            text = label
            isAllCaps = false
            setTextColor(Color.BLACK)
            background = GradientDrawable().apply {
                cornerRadius = dp(8).toFloat()
                setColor(Color.WHITE)
            }
            minimumHeight = dp(40)
            setPadding(dp(14), dp(8), dp(14), dp(8))
            setOnClickListener { onClick() }
        }
    }

    private fun updateConfig(next: LauncherStore.HomeConfig) {
        config = next
        LauncherStore.save(this, next)
    }

    private fun dp(value: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics
        ).toInt()
    }
}
`;

  const setupNotes = `# v0iD_launcher — Native Android Launcher (Android 5.0–15)

## What is included in this ZIP
- Native Android Studio / Gradle Kotlin launcher (no WebView) with minSdk = 21 (Android 5.0 Lollipop), compileSdk = 30, targetSdk = 30 (Android 11).
- Pure black (#000000) & white (#FFFFFF) single-column, left-aligned, scrollable text-only Home Screen (MainActivity.kt) with app names shown as-is.
- On-device Settings screen (SettingsActivity.kt) accessed from the top-right gear:
  - Tap installed apps (Play Store, F-Droid, etc.) to highlight and show them on the home screen
  - Sliding scales (SeekBar) for App Text Size (${TEXT_SIZE_MIN}–${TEXT_SIZE_MAX}sp) and Row Spacing (${ROW_SPACING_MIN}–${ROW_SPACING_MAX}dp)

## Build & Install
1. Unzip this folder and open it in Android Studio (or run \`gradle assembleDebug\`).
2. Enable USB Debugging on your Android device and install the APK via Android Studio Run or \`adb install app/build/outputs/apk/debug/app-debug.apk\`.
3. Open Settings -> Apps -> Default Apps -> Home App -> v0iD_launcher (or tap the button inside v0iD_launcher Settings).
`;

  return [
    {
      path: 'app/src/main/java/com/v0id/launcher/MainActivity.kt',
      label: 'MainActivity.kt',
      content: mainActivityKt,
    },
    {
      path: 'app/src/main/java/com/v0id/launcher/SettingsActivity.kt',
      label: 'SettingsActivity.kt',
      content: settingsActivityKt,
    },
    {
      path: 'app/src/main/java/com/v0id/launcher/LauncherStore.kt',
      label: 'LauncherStore.kt',
      content: launcherStoreKt,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      label: 'AndroidManifest.xml',
      content: manifestXml,
    },
    {
      path: 'app/build.gradle.kts',
      label: 'app/build.gradle.kts',
      content: appBuildGradleKts,
    },
    {
      path: 'build.gradle.kts',
      label: 'build.gradle.kts',
      content: rootBuildGradleKts,
    },
    {
      path: 'settings.gradle.kts',
      label: 'settings.gradle.kts',
      content: settingsGradleKts,
    },
    {
      path: 'gradle.properties',
      label: 'gradle.properties',
      content: gradleProperties,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      label: 'themes.xml',
      content: themesXml,
    },
    {
      path: 'README.md',
      label: 'Setup Guide',
      content: setupNotes,
    },
  ];
}
