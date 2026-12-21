# v0iD_launcher

> **Vibe-coded notice:** This project is **100% vibe coded** — generated and iterated through prompts, not hand-written line by line by a software engineer. Review the code, test on a device you're comfortable tinkering with, and use it at your own risk.

A minimalist, text-only Android launcher. Pure black background, white text, nothing else.

## What It Does

- **Pure black & white**: `#000000` background and `#FFFFFF` text — no app icons, widgets, folders, wallpapers, or notification badges.
- **Installed apps only**: Lists apps installed on your device (Play Store, F-Droid, etc.) using Android's `PackageManager`. No custom shortcuts, URLs, or presets.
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
- **Permissions**: `QUERY_ALL_PACKAGES` (required on Android 11+ to query installed launchable apps)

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

This repository also includes an interactive Android phone preview built with React, TypeScript, Vite, and Tailwind CSS. The preview uses a stand-in list of common apps in place of Android's `PackageManager`.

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
