# v0iD_launcher

> **Vibe-coded notice:** This project is **100% vibe coded** — generated and iterated through prompts, not hand-written line by line by a software engineer. Review the code, test on a device you're comfortable tinkering with, and use it at your own risk.

A minimalist, text-only Android launcher. Pure black background, white text, nothing else.

## Inspiration & Why This Exists

**v0iD_launcher** was inspired by [**Olauncher**](https://github.com/tanujnotes/Olauncher). Olauncher is an awesome minimalist launcher and the two apps share a similar spirit, but Olauncher didn't do *exactly* what this app does — so I created v0iD_launcher instead.

Rather than copying Olauncher wholesale, **v0iD_launcher** borrows the **smoothness of its Android backend** plus **three invisible gestures/actions** that keep the home screen spotless.

### Features & Backend Patterns Borrowed from Olauncher (Disclosed)

Every feature and backend change inspired by Olauncher is listed below:

**Invisible interactions**
1. **Long-press an app for App Info / Uninstall**: Opens Android's app details screen (`LauncherApps.startAppDetailsActivity` with `Settings.ACTION_APPLICATION_DETAILS_SETTINGS` fallback) or system uninstall prompt (`ACTION_DELETE`).
2. **Swipe down for notifications**: Pulls down the notification shade from the top of the home screen using `StatusBarManager.expandNotificationsPanel` (with an `AccessibilityService` fallback).
3. **Double-tap empty space to lock the screen**: Locks the screen via a minimal optional `AccessibilityService` (`GLOBAL_ACTION_LOCK_SCREEN` on Android 9+) so fingerprint/biometric unlock continues to work. It does not read screen content (`canRetrieveWindowContent="false"`).

**Backend smoothness**
4. **`LauncherApps` + `UserManager` multi-profile querying & launching**: Queries launchable apps across user profiles (including work profiles / cloned apps on API 21+) and launches them directly via `LauncherApps.startMainActivity`, with a `PackageManager` fallback.
5. **Smooth source-bounds app launch animations**: Passes the tapped row's on-screen `Rect` bounds into `startMainActivity` so Android animates apps open cleanly from the text you tapped.
6. **Background app scanning & in-memory caching (`InstalledAppsRepository`)**: Loads installed apps on a background thread (`ExecutorService`), pre-warms the cache when the launcher starts, and reuses the cached list so opening **Settings → Apps** stays responsive instead of freezing the UI thread.
7. **Locale-aware `Collator` sorting**: Sorts app labels using `Collator` for the device locale rather than basic `.lowercase()` sorting, so accented and non-Latin app names order naturally.
8. **Live package tracking (`LauncherApps.Callback`)**: Listens for app installs, updates, and uninstalls to refresh the cache automatically and remove uninstalled apps from the home screen without manual cleanup.
9. **Avoided unnecessary UI rebuilds**: Tracks the last rendered home configuration in `MainActivity` so returning from another app doesn't tear down and recreate the list (preserving scroll position), and declares `configChanges` on `MainActivity` so orientation/size changes don't restart the home screen.

Nothing else from Olauncher (gestures for left/right apps, drag-to-reorder, search bar, quotes, renaming, hiding drawers, duplicate clocks, wallpapers, or A–Z side navigation) was added.

## What It Does

- **Pure black & white**: `#000000` background and `#FFFFFF` text — no app icons, widgets, folders, wallpapers, or notification badges.
- **Installed apps only**: Lists apps installed on your device (Play Store, F-Droid, etc.). No custom shortcuts, URLs, or presets.
- **Single column, left aligned**: Displays app names as-is in one clean vertical column.
- **Natural scrolling**: Short lists center vertically; longer lists scroll smoothly up and down with no A–Z side navigation or forced shrinking.
- **Zero duplicate chrome**: Relies on Android's standard status bar clock and system navigation buttons.

## Settings

Open Settings from the gear icon in the top-right corner of the home screen. Every change saves automatically — press your phone's **Back** or **Home** button to return.

- **Apps**: Shows every launchable app installed on the device. Tap an app to highlight it (white background, black text) and add it to the home screen; tap again to remove it. Uses your chosen text size and row spacing.
- **Display**:
  - **App Text Size** slider (`14–56sp`)
  - **Row Spacing** slider (`0–40dp`)
  - **Set Default Home App** shortcut to switch Android's default launcher

## Android App Details

The launcher itself is a native Kotlin Android app (no WebView):

- **Package ID**: `com.v0id.launcher`
- **Minimum SDK**: `21` (Android 5.0 Lollipop)
- **Compile / Target SDK**: `30` (Android 11)
- **Permissions**:
  - `QUERY_ALL_PACKAGES` (required on Android 11+ to query installed launchable apps)
  - `EXPAND_STATUS_BAR` (allows swipe-down to open the notification shade)
  - Optional `AccessibilityService` (`BIND_ACCESSIBILITY_SERVICE`, user-enabled in Android Settings, `canRetrieveWindowContent="false"`) — used only for double-tap screen lock on Android 9+ and notification shade fallback

## Build & Install (Android)

1. Open the Android Gradle project (`app/`, `build.gradle.kts`, `settings.gradle.kts`) in **Android Studio**, or build from the command line:
   ```bash
   gradle assembleDebug
   ```
2. Install the APK on your device:
   ```bash
   adb install app/build/outputs/apk/debug/app-debug.apk
   ```
3. Set it as your default launcher:
   **Settings → Apps → Default apps → Home app → v0iD_launcher** (or tap **Set Default Home App** inside v0iD_launcher Settings).

## Interactive Browser Preview

This repository also includes an interactive Android phone preview built with React, TypeScript, Vite, and Tailwind CSS. The preview uses a stand-in list of common apps in place of Android's `LauncherApps` / `PackageManager`.

```bash
npm install
npm run dev
```

Available scripts:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local preview server on port `3000` |
| `npm run build` | Build the production preview bundle |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |

## Project Structure

```text
src/
├── App.tsx                       # Screen navigation, settings state, and launch handling
├── components/
│   ├── AndroidPhoneFrame.tsx     # Phone bezel, status bar, and 3-button nav bar for preview
│   ├── HomeScreen.tsx            # Pure black & white scrollable single-column launcher screen
│   └── SettingsModal.tsx         # Two-tab Settings UI (Apps | Display) with auto-save
├── types/launcher.ts             # Data types, slider bounds, and preview app list
└── utils/
    ├── androidExport.ts          # Native Kotlin/Gradle Android launcher project source
    ├── sizing.ts                 # Shared Tailwind class maps for text size and row spacing
    ├── storage.ts                # Local persistence for the browser preview
    └── zip.ts                    # ZIP archive helper for the Android project files
```
