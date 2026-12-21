import {
  DEFAULT_SETTINGS,
  LauncherApp,
  LauncherSettings,
  ROW_SPACING_MAX,
  ROW_SPACING_MIN,
  TEXT_SIZE_MAX,
  TEXT_SIZE_MIN,
} from '../types/launcher';

const STORAGE_KEY = 'monocast_launcher_settings_v4';

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function loadSettings(): LauncherSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<LauncherSettings>;
    return normalizeSettings(parsed);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: LauncherSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function normalizeSettings(input: Partial<LauncherSettings>): LauncherSettings {
  const validApps: LauncherApp[] = Array.isArray(input.apps)
    ? input.apps
        .filter(
          (item): item is LauncherApp =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            typeof item.packageName === 'string'
        )
        .map((item) => ({
          id: item.id,
          name: item.name.trim() || 'Untitled App',
          packageName: item.packageName.trim(),
          visible: typeof item.visible === 'boolean' ? item.visible : true,
        }))
        .filter((item) => item.packageName.length > 0)
    : DEFAULT_SETTINGS.apps;

  return {
    apps: validApps,
    textSize: clampNumber(
      input.textSize,
      TEXT_SIZE_MIN,
      TEXT_SIZE_MAX,
      DEFAULT_SETTINGS.textSize
    ),
    rowSpacing: clampNumber(
      input.rowSpacing,
      ROW_SPACING_MIN,
      ROW_SPACING_MAX,
      DEFAULT_SETTINGS.rowSpacing
    ),
  };
}

export function isAndroidBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent);
}

export function buildLaunchHref(app: LauncherApp): string {
  const pkg = app.packageName.trim();
  if (!pkg) return '#';
  return `intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${encodeURIComponent(
    pkg
  )};end`;
}

export function createAppId(packageName: string): string {
  const slug = packageName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
  return `${slug || 'app'}-${Date.now().toString(36)}`;
}
