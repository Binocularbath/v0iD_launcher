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

    <!-- Allows pulling down the notification shade on swipe-down gesture -->
    <uses-permission android:name="android.permission.EXPAND_STATUS_BAR" />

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
            android:excludeFromRecents="true"
            android:configChanges="orientation|screenSize|keyboardHidden">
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

        <!-- Optional accessibility service used solely for double-tap screen lock (Android 9+) -->
        <service
            android:name=".LockAccessibilityService"
            android:exported="true"
            android:label="v0iD_launcher"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service" />
        </service>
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

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="accessibility_service_description">Lets v0iD_launcher lock the screen when you double-tap empty space on the home screen (Android 9+). Does not read screen content.</string>
</resources>
`;

  const accessibilityServiceXml = `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault"
    android:canRetrieveWindowContent="false"
    android:description="@string/accessibility_service_description" />
`;

  const lockAccessibilityServiceKt = `package com.v0id.launcher

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.os.Build
import android.view.accessibility.AccessibilityEvent

/**
 * Minimal optional AccessibilityService used only to lock the screen on double-tap
 * (Android 9+) without breaking biometric unlock, matching Olauncher's pattern.
 * Does not inspect or retrieve screen content.
 */
class LockAccessibilityService : AccessibilityService() {

    companion object {
        @Volatile
        var instance: LockAccessibilityService? = null
            private set
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Unused — no screen content is read
    }

    override fun onInterrupt() {
        // Unused
    }

    override fun onUnbind(intent: Intent?): Boolean {
        instance = null
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        instance = null
        super.onDestroy()
    }

    fun lockScreen(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            performGlobalAction(GLOBAL_ACTION_LOCK_SCREEN)
        } else {
            false
        }
    }

    fun expandNotifications(): Boolean {
        return performGlobalAction(GLOBAL_ACTION_NOTIFICATIONS)
    }
}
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
        val packageName: String,
        val componentName: String = "",
        val userSerial: Long = -1L
    ) {
        val uniqueKey: String
            get() = "\${packageName}#\${userSerial}"
    }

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
            obj.put("componentName", item.componentName)
            obj.put("userSerial", item.userSerial)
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
                val component = obj.optString("componentName").trim()
                val serial = if (obj.has("userSerial")) obj.optLong("userSerial", -1L) else -1L
                if (name.isNotEmpty() && pkg.isNotEmpty()) {
                    result.add(LauncherItem(name, pkg, component, serial))
                }
            }
            result
        } catch (_: Exception) {
            seedItems()
        }
    }
}
`;

  const installedAppsRepositoryKt = `package com.v0id.launcher

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.LauncherApps
import android.graphics.Rect
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.os.Process
import android.os.UserHandle
import android.os.UserManager
import android.provider.Settings
import android.view.View
import android.widget.Toast
import java.text.Collator
import java.util.Locale
import java.util.concurrent.Executors

/**
 * Backend app discovery, caching, sorting, and launching helper.
 * Patterns inspired by Olauncher (LauncherApps + UserManager multi-profile queries,
 * background loading, locale-aware Collator sorting, and source-bounds app launch).
 */
object InstalledAppsRepository {
    private val executor = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())

    @Volatile
    private var cachedApps: List<LauncherStore.LauncherItem>? = null

    fun invalidate() {
        cachedApps = null
    }

    fun getUserSerial(context: Context, user: UserHandle): Long {
        return try {
            val userManager = context.getSystemService(Context.USER_SERVICE) as UserManager
            userManager.getSerialNumberForUser(user)
        } catch (_: Exception) {
            -1L
        }
    }

    fun loadAsync(
        context: Context,
        onLoaded: (List<LauncherStore.LauncherItem>) -> Unit
    ) {
        val warm = cachedApps
        if (warm != null) {
            onLoaded(warm)
            return
        }

        val appContext = context.applicationContext
        executor.execute {
            val apps = queryInstalledApps(appContext)
            cachedApps = apps
            mainHandler.post {
                onLoaded(apps)
            }
        }
    }

    fun warmUp(context: Context) {
        if (cachedApps != null) return
        val appContext = context.applicationContext
        executor.execute {
            if (cachedApps == null) {
                cachedApps = queryInstalledApps(appContext)
            }
        }
    }

    fun launchApp(
        context: Context,
        item: LauncherStore.LauncherItem,
        sourceView: View?
    ) {
        try {
            val launcherApps =
                context.getSystemService(Context.LAUNCHER_APPS_SERVICE) as? LauncherApps
            val userManager =
                context.getSystemService(Context.USER_SERVICE) as? UserManager

            if (launcherApps != null && userManager != null) {
                val targetUser = resolveUser(userManager, item.userSerial)
                val component = if (item.componentName.isNotEmpty()) {
                    ComponentName.unflattenFromString(item.componentName)
                } else {
                    launcherApps.getActivityList(item.packageName, targetUser)
                        .firstOrNull()
                        ?.componentName
                }

                if (component != null) {
                    val sourceBounds = sourceView?.let { view ->
                        val loc = IntArray(2)
                        view.getLocationOnScreen(loc)
                        Rect(loc[0], loc[1], loc[0] + view.width, loc[1] + view.height)
                    }
                    launcherApps.startMainActivity(component, targetUser, sourceBounds, null)
                    return
                }
            }

            val fallbackIntent =
                context.packageManager.getLaunchIntentForPackage(item.packageName)
            if (fallbackIntent != null) {
                fallbackIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                context.startActivity(fallbackIntent)
            } else {
                Toast.makeText(
                    context,
                    "\${item.name} is not installed",
                    Toast.LENGTH_SHORT
                ).show()
            }
        } catch (_: Exception) {
            Toast.makeText(
                context,
                "Could not open \${item.name}",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    fun openAppInfo(
        context: Context,
        item: LauncherStore.LauncherItem,
        sourceView: View?
    ) {
        try {
            val launcherApps =
                context.getSystemService(Context.LAUNCHER_APPS_SERVICE) as? LauncherApps
            val userManager =
                context.getSystemService(Context.USER_SERVICE) as? UserManager

            if (launcherApps != null && userManager != null) {
                val targetUser = resolveUser(userManager, item.userSerial)
                val component = if (item.componentName.isNotEmpty()) {
                    ComponentName.unflattenFromString(item.componentName)
                } else {
                    launcherApps.getActivityList(item.packageName, targetUser)
                        .firstOrNull()
                        ?.componentName
                }

                if (component != null) {
                    val sourceBounds = sourceView?.let { view ->
                        val loc = IntArray(2)
                        view.getLocationOnScreen(loc)
                        Rect(loc[0], loc[1], loc[0] + view.width, loc[1] + view.height)
                    }
                    launcherApps.startAppDetailsActivity(component, targetUser, sourceBounds, null)
                    return
                }
            }

            val fallbackIntent = Intent(
                Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:\${item.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(fallbackIntent)
        } catch (_: Exception) {
            Toast.makeText(
                context,
                "Could not open app info for \${item.name}",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    fun requestUninstall(
        context: Context,
        item: LauncherStore.LauncherItem
    ) {
        try {
            val intent = Intent(
                Intent.ACTION_DELETE,
                Uri.parse("package:\${item.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                val userManager =
                    context.getSystemService(Context.USER_SERVICE) as? UserManager
                if (userManager != null && item.userSerial >= 0L) {
                    val targetUser = userManager.getUserForSerialNumber(item.userSerial)
                    if (targetUser != null) {
                        putExtra(Intent.EXTRA_USER, targetUser)
                    }
                }
            }
            context.startActivity(intent)
        } catch (_: Exception) {
            Toast.makeText(
                context,
                "Could not uninstall \${item.name}",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    private fun resolveUser(userManager: UserManager, userSerial: Long): UserHandle {
        if (userSerial >= 0L) {
            val resolved = userManager.getUserForSerialNumber(userSerial)
            if (resolved != null) return resolved
        }
        return Process.myUserHandle()
    }

    private fun queryInstalledApps(context: Context): List<LauncherStore.LauncherItem> {
        val selfPkg = context.packageName
        val items = LinkedHashMap<String, LauncherStore.LauncherItem>()

        try {
            val launcherApps =
                context.getSystemService(Context.LAUNCHER_APPS_SERVICE) as? LauncherApps
            val userManager =
                context.getSystemService(Context.USER_SERVICE) as? UserManager

            if (launcherApps != null && userManager != null) {
                val profiles = userManager.userProfiles
                for (profile in profiles) {
                    val serial = userManager.getSerialNumberForUser(profile)
                    val activities = launcherApps.getActivityList(null, profile)
                    for (activity in activities) {
                        val pkg = activity.applicationInfo.packageName
                        if (pkg == selfPkg) continue
                        val label = activity.label?.toString()?.trim().orEmpty()
                        if (label.isEmpty()) continue
                        val key = "\${pkg}#\${serial}"
                        if (!items.containsKey(key)) {
                            items[key] = LauncherStore.LauncherItem(
                                name = label,
                                packageName = pkg,
                                componentName = activity.componentName.flattenToString(),
                                userSerial = serial
                            )
                        }
                    }
                }
            }
        } catch (_: Exception) {
            // Fall back to PackageManager below
        }

        if (items.isEmpty()) {
            val pm = context.packageManager
            val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
                addCategory(Intent.CATEGORY_LAUNCHER)
            }
            val resolved = pm.queryIntentActivities(mainIntent, 0)
            for (info in resolved) {
                val pkg = info.activityInfo.packageName
                if (pkg == selfPkg) continue
                val key = "\${pkg}#-1"
                if (!items.containsKey(key)) {
                    val component = ComponentName(pkg, info.activityInfo.name).flattenToString()
                    items[key] = LauncherStore.LauncherItem(
                        name = info.loadLabel(pm).toString().trim(),
                        packageName = pkg,
                        componentName = component,
                        userSerial = -1L
                    )
                }
            }
        }

        val collator = Collator.getInstance(Locale.getDefault()).apply {
            strength = Collator.PRIMARY
        }

        return items.values.sortedWith { a, b ->
            val cmp = collator.compare(a.name, b.name)
            if (cmp != 0) cmp else a.packageName.compareTo(b.packageName)
        }
    }
}
`;

  const mainActivityKt = `package com.v0id.launcher

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.LauncherApps
import android.graphics.Color
import android.graphics.Typeface
import android.os.Build
import android.os.Bundle
import android.os.UserHandle
import android.provider.Settings
import android.text.TextUtils
import android.util.TypedValue
import android.view.GestureDetector
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.widget.ImageButton
import android.widget.LinearLayout
import android.widget.RelativeLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    private lateinit var appsContainer: LinearLayout
    private lateinit var scrollView: ScrollView
    private lateinit var gestureDetector: GestureDetector
    private var lastRenderedConfig: LauncherStore.HomeConfig? = null
    private var launcherAppsService: LauncherApps? = null

    private val packageCallback = object : LauncherApps.Callback() {
        override fun onPackageRemoved(packageName: String, user: UserHandle) {
            InstalledAppsRepository.invalidate()
            val serial = InstalledAppsRepository.getUserSerial(this@MainActivity, user)
            val current = LauncherStore.load(this@MainActivity)
            val filtered = current.items.filterNot {
                it.packageName == packageName && (it.userSerial == -1L || it.userSerial == serial)
            }
            if (filtered.size != current.items.size) {
                val updated = current.copy(items = filtered)
                LauncherStore.save(this@MainActivity, updated)
                runOnUiThread {
                    if (!isFinishing && !isDestroyed) {
                        renderIfChanged(updated)
                    }
                }
            }
        }

        override fun onPackageAdded(packageName: String, user: UserHandle) {
            InstalledAppsRepository.invalidate()
        }

        override fun onPackageChanged(packageName: String, user: UserHandle) {
            InstalledAppsRepository.invalidate()
        }

        override fun onPackagesAvailable(
            packageNames: Array<out String>,
            user: UserHandle,
            replacing: Boolean
        ) {
            InstalledAppsRepository.invalidate()
        }

        override fun onPackagesUnavailable(
            packageNames: Array<out String>,
            user: UserHandle,
            replacing: Boolean
        ) {
            if (!replacing) {
                InstalledAppsRepository.invalidate()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        gestureDetector = GestureDetector(this, HomeGestureListener())
        setContentView(buildHomeScreen())

        // Pre-warm the installed apps cache off the UI thread so Settings opens immediately
        InstalledAppsRepository.warmUp(this)

        launcherAppsService = getSystemService(Context.LAUNCHER_APPS_SERVICE) as? LauncherApps
        launcherAppsService?.registerCallback(packageCallback)
    }

    override fun dispatchTouchEvent(ev: MotionEvent): Boolean {
        gestureDetector.onTouchEvent(ev)
        return super.dispatchTouchEvent(ev)
    }

    override fun onResume() {
        super.onResume()
        renderIfChanged(LauncherStore.load(this))
    }

    override fun onDestroy() {
        launcherAppsService?.unregisterCallback(packageCallback)
        super.onDestroy()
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

        scrollView = ScrollView(this).apply {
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

    private fun renderIfChanged(config: LauncherStore.HomeConfig) {
        if (config == lastRenderedConfig) return
        lastRenderedConfig = config
        renderApps(config)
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
            setOnClickListener { view ->
                InstalledAppsRepository.launchApp(this@MainActivity, item, view)
            }
            setOnLongClickListener { view ->
                showAppMenu(item, view)
                true
            }
        }
    }

    private fun showAppMenu(item: LauncherStore.LauncherItem, anchorView: View) {
        val options = arrayOf("App Info", "Uninstall")
        val dialog = AlertDialog.Builder(
            this,
            androidx.appcompat.R.style.Theme_AppCompat_Dialog_Alert
        )
            .setTitle(item.name)
            .setItems(options) { _, which ->
                when (which) {
                    0 -> InstalledAppsRepository.openAppInfo(this, item, anchorView)
                    1 -> InstalledAppsRepository.requestUninstall(this, item)
                }
            }
            .create()
        dialog.window?.setBackgroundDrawableResource(android.R.color.black)
        dialog.show()
    }

    private fun isPointOnChildView(rawX: Float, rawY: Float): Boolean {
        val loc = IntArray(2)
        for (i in 0 until appsContainer.childCount) {
            val child = appsContainer.getChildAt(i)
            if (child !is TextView || !child.isClickable) continue
            child.getLocationOnScreen(loc)
            if (
                rawX >= loc[0] &&
                rawX <= loc[0] + child.width &&
                rawY >= loc[1] &&
                rawY <= loc[1] + child.height
            ) {
                return true
            }
        }
        return false
    }

    private fun handleDoubleTapLock() {
        val service = LockAccessibilityService.instance
        if (service != null && service.lockScreen()) {
            return
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            Toast.makeText(
                this,
                "Double-tap lock requires Android 9 or newer",
                Toast.LENGTH_SHORT
            ).show()
            return
        }
        Toast.makeText(
            this,
            "Enable v0iD_launcher in Accessibility to lock screen",
            Toast.LENGTH_SHORT
        ).show()
        try {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
        } catch (_: Exception) {
            // Ignore if settings cannot be opened
        }
    }

    @SuppressLint("WrongConstant", "PrivateApi")
    private fun expandNotificationShade() {
        try {
            val statusBarService = getSystemService("statusbar")
            if (statusBarService != null) {
                val statusBarManager = Class.forName("android.app.StatusBarManager")
                val method = statusBarManager.getMethod("expandNotificationsPanel")
                method.invoke(statusBarService)
                return
            }
        } catch (_: Exception) {
            // Fall back to AccessibilityService global action
        }
        LockAccessibilityService.instance?.expandNotifications()
    }

    private inner class HomeGestureListener : GestureDetector.SimpleOnGestureListener() {
        override fun onDoubleTap(e: MotionEvent): Boolean {
            if (!isPointOnChildView(e.rawX, e.rawY)) {
                handleDoubleTapLock()
                return true
            }
            return false
        }

        override fun onFling(
            e1: MotionEvent?,
            e2: MotionEvent,
            velocityX: Float,
            velocityY: Float
        ): Boolean {
            val start = e1 ?: return false
            val dy = e2.rawY - start.rawY
            val dx = e2.rawX - start.rawX
            if (
                !scrollView.canScrollVertically(-1) &&
                dy > dp(56) &&
                dy > kotlin.math.abs(dx) * 1.4f &&
                velocityY > kotlin.math.abs(velocityX)
            ) {
                expandNotificationShade()
                return true
            }
            return false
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
        val selectedKeys = config.items.map { it.uniqueKey }.toMutableSet()
        val legacySelectedPackages = config.items
            .filter { it.userSerial == -1L }
            .map { it.packageName }
            .toMutableSet()

        InstalledAppsRepository.loadAsync(this) { installed ->
            if (isFinishing || isDestroyed || activeTab != "apps") return@loadAsync

            container.removeAllViews()

            if (installed.isEmpty()) {
                container.addView(TextView(this).apply {
                    text = "No installed apps found."
                    setTextColor(Color.WHITE)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
                    setPadding(0, dp(12), 0, dp(12))
                })
                return@loadAsync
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

                fun isSelected(): Boolean {
                    return selectedKeys.contains(app.uniqueKey) ||
                        legacySelectedPackages.contains(app.packageName)
                }

                fun applyHighlight() {
                    val selected = isSelected()
                    val bg = GradientDrawable().apply {
                        cornerRadius = dp(8).toFloat()
                        setColor(if (selected) Color.WHITE else Color.BLACK)
                    }
                    row.background = bg
                    row.setTextColor(if (selected) Color.BLACK else Color.WHITE)
                }

                applyHighlight()

                row.setOnClickListener {
                    val selected = isSelected()
                    val nextItems = if (selected) {
                        selectedKeys.remove(app.uniqueKey)
                        legacySelectedPackages.remove(app.packageName)
                        config.items.filterNot {
                            it.uniqueKey == app.uniqueKey ||
                                (it.userSerial == -1L && it.packageName == app.packageName)
                        }
                    } else {
                        selectedKeys.add(app.uniqueKey)
                        config.items + app
                    }
                    updateConfig(config.copy(items = nextItems))
                    applyHighlight()
                }

                container.addView(row)
            }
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

> **Vibe-coded notice:** This project is **100% vibe coded** — generated and iterated through prompts, not hand-written line by line by a software engineer. Review the code and use it at your own risk.

## Inspiration & Credits
v0iD_launcher was inspired by **Olauncher** (https://github.com/tanujnotes/Olauncher). Olauncher is a great minimalist launcher, but it didn't do exactly what I wanted here, so I created v0iD_launcher.

Features & backend patterns borrowed from Olauncher:
- **Long-press an app** for **App Info** (\`LauncherApps.startAppDetailsActivity\`) and **Uninstall** (\`ACTION_DELETE\`)
- **Swipe down** from the top of the home screen to pull down the notification shade (\`StatusBarManager\` with \`AccessibilityService\` fallback)
- **Double-tap empty space** to lock the screen via a minimal optional \`AccessibilityService\` (\`GLOBAL_ACTION_LOCK_SCREEN\` on Android 9+) so biometric unlock keeps working
- \`LauncherApps\` + \`UserManager\` for querying and launching apps cleanly across user/work profiles (API 21+), with \`PackageManager\` fallback
- Source-bounds \`startMainActivity\` launch animations from the tapped row
- Background executor app loading and in-memory caching so Settings opens instantly without blocking the UI thread
- Locale-aware \`Collator\` alphabetical sorting
- \`LauncherApps.Callback\` live updates when apps are installed, updated, or uninstalled (automatically dropping uninstalled apps from the home list)
- Diffed home screen renders and \`configChanges\` handling to avoid unnecessary view rebuilds and preserve scroll position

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
      path: 'app/src/main/java/com/v0id/launcher/InstalledAppsRepository.kt',
      label: 'InstalledAppsRepository.kt',
      content: installedAppsRepositoryKt,
    },
    {
      path: 'app/src/main/java/com/v0id/launcher/LockAccessibilityService.kt',
      label: 'LockAccessibilityService.kt',
      content: lockAccessibilityServiceKt,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      label: 'AndroidManifest.xml',
      content: manifestXml,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      label: 'strings.xml',
      content: stringsXml,
    },
    {
      path: 'app/src/main/res/xml/accessibility_service.xml',
      label: 'accessibility_service.xml',
      content: accessibilityServiceXml,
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
