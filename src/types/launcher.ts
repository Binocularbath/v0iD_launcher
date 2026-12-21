export const TEXT_SIZE_MIN = 14;
export const TEXT_SIZE_MAX = 56;
export const TEXT_SIZE_DEFAULT = 32;

export const ROW_SPACING_MIN = 0;
export const ROW_SPACING_MAX = 40;
export const ROW_SPACING_DEFAULT = 10;

export interface LauncherApp {
  id: string;
  name: string;
  packageName: string;
  visible: boolean;
}

export interface LauncherSettings {
  apps: LauncherApp[];
  textSize: number;
  rowSpacing: number;
}

export interface DeviceAppSample {
  name: string;
  packageName: string;
}

/**
 * Stand-in list for the browser preview only.
 * The exported native Android launcher queries PackageManager dynamically
 * for every app installed on the device (Play Store, F-Droid, etc.).
 */
export const PREVIEW_DEVICE_APPS: DeviceAppSample[] = [
  { name: 'AntennaPod', packageName: 'de.danoeh.antennapod' },
  { name: 'Audiobookshelf', packageName: 'com.audiobookshelf.app' },
  { name: 'Calculator', packageName: 'com.android.calculator2' },
  { name: 'Calendar', packageName: 'com.google.android.calendar' },
  { name: 'Camera', packageName: 'com.android.camera2' },
  { name: 'Clock', packageName: 'com.google.android.deskclock' },
  { name: 'Contacts', packageName: 'com.android.contacts' },
  { name: 'F-Droid', packageName: 'org.fdroid.fdroid' },
  { name: 'Files', packageName: 'com.android.documentsui' },
  { name: 'Finamp', packageName: 'com.unicornsonlsd.finamp' },
  { name: 'Firefox', packageName: 'org.mozilla.firefox' },
  { name: 'Jellyfin', packageName: 'org.jellyfin.mobile' },
  { name: 'Kodi', packageName: 'org.xbmc.kodi' },
  { name: 'Koreader', packageName: 'org.koreader.launcher' },
  { name: 'Messages', packageName: 'com.google.android.apps.messaging' },
  { name: 'NewPipe', packageName: 'org.schabi.newpipe' },
  { name: 'Organic Maps', packageName: 'app.organicmaps' },
  { name: 'Phone', packageName: 'com.android.dialer' },
  { name: 'Plex', packageName: 'com.plexapp.android' },
  { name: 'Settings', packageName: 'com.android.settings' },
  { name: 'Signal', packageName: 'org.thoughtcrime.securesms' },
  { name: 'Spotify', packageName: 'com.spotify.music' },
  { name: 'Symfonium', packageName: 'app.symfonik.music.player' },
  { name: 'VLC', packageName: 'org.videolan.vlc' },
  { name: 'YouTube', packageName: 'com.google.android.youtube' },
];

export const DEFAULT_SETTINGS: LauncherSettings = {
  apps: [],
  textSize: TEXT_SIZE_DEFAULT,
  rowSpacing: ROW_SPACING_DEFAULT,
};
