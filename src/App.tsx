import { useCallback, useEffect, useState } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { SettingsModal } from './components/SettingsModal';
import { LauncherApp, LauncherSettings } from './types/launcher';
import {
  buildLaunchHref,
  isAndroidBrowser,
  loadSettings,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [settings, setSettings] = useState<LauncherSettings>(() => loadSettings());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [launchNotice, setLaunchNotice] = useState<{
    appName: string;
    target: string;
    message: string;
  } | null>(null);

  const updateSettings = useCallback((next: LauncherSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const openSettings = useCallback(() => {
    setLaunchNotice(null);
    setIsSettingsOpen(true);
    try {
      window.history.pushState({ settings: true }, '');
    } catch {
      // Ignore history API restrictions
    }
  }, []);

  const closeSettings = useCallback(() => {
    setIsSettingsOpen(false);
  }, []);

  useEffect(() => {
    if (!isSettingsOpen) return;

    const handlePopState = () => {
      setIsSettingsOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSettingsOpen(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSettingsOpen]);

  const handleLaunchApp = (app: LauncherApp) => {
    const href = buildLaunchHref(app);

    if (isAndroidBrowser()) {
      window.location.assign(href);
      return;
    }

    setLaunchNotice({
      appName: app.name,
      target: app.packageName,
      message: `Android intent ready: ${app.packageName}`,
    });
  };

  if (isSettingsOpen) {
    return (
      <SettingsModal
        settings={settings}
        onUpdateSettings={updateSettings}
        onClose={closeSettings}
      />
    );
  }

  return (
    <HomeScreen
      settings={settings}
      onOpenSettings={openSettings}
      onLaunchApp={handleLaunchApp}
      launchNotice={launchNotice}
      onDismissNotice={() => setLaunchNotice(null)}
    />
  );
}
