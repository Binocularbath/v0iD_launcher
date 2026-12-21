import { Settings } from 'lucide-react';
import { LauncherApp, LauncherSettings } from '../types/launcher';
import { AndroidPhoneFrame } from './AndroidPhoneFrame';
import {
  ROW_SPACING_OPTIONS,
  TEXT_SIZE_OPTIONS,
  findNearestIndex,
} from '../utils/sizing';

interface HomeScreenProps {
  settings: LauncherSettings;
  onOpenSettings: () => void;
  onLaunchApp: (app: LauncherApp) => void;
  launchNotice: { appName: string; target: string; message: string } | null;
  onDismissNotice: () => void;
}

export function HomeScreen({
  settings,
  onOpenSettings,
  onLaunchApp,
  launchNotice,
  onDismissNotice,
}: HomeScreenProps) {
  const visibleApps = settings.apps.filter((app) => app.visible);
  const textClass =
    TEXT_SIZE_OPTIONS[findNearestIndex(TEXT_SIZE_OPTIONS, settings.textSize)]
      .className;
  const gapClass =
    ROW_SPACING_OPTIONS[
      findNearestIndex(ROW_SPACING_OPTIONS, settings.rowSpacing)
    ].gapClass;

  return (
    <AndroidPhoneFrame
      onBack={launchNotice ? onDismissNotice : undefined}
      onHome={onDismissNotice}
    >
      <div className="flex-1 min-h-0 w-full bg-black text-white flex flex-col px-6 py-4 overflow-hidden">
        <header className="w-full flex items-center justify-end min-h-[44px] shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open launcher settings"
            title="Settings"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-white hover:opacity-70 active:opacity-50 transition-opacity duration-150 cursor-pointer"
          >
            <Settings className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </header>

        <main className="flex-1 min-h-0 flex flex-col overflow-y-auto py-2">
          {visibleApps.length === 0 ? (
            <div className="my-auto flex flex-col gap-4 items-start text-left">
              <p className="text-xl font-semibold tracking-[0.01em] text-white">
                No apps loaded.
              </p>
              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-[44px] py-2 text-sm font-medium text-white underline underline-offset-4 hover:opacity-70 active:opacity-50 transition-opacity duration-150 cursor-pointer"
              >
                Open Launcher Settings
              </button>
            </div>
          ) : (
            <nav
              aria-label="Launcher apps"
              className={`my-auto w-full grid grid-cols-1 ${gapClass}`}
            >
              {visibleApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onLaunchApp(app)}
                  className={`w-full flex items-center text-left justify-start py-0.5 ${textClass} font-semibold tracking-[0.01em] bg-black text-white hover:opacity-70 active:opacity-45 transition-opacity duration-150 cursor-pointer min-w-0`}
                >
                  <span className="truncate">{app.name}</span>
                </button>
              ))}
            </nav>
          )}
        </main>

        {launchNotice && (
          <footer className="shrink-0 pt-2">
            <div
              role="status"
              className="w-full bg-black border-t border-white pt-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-white truncate">
                  {launchNotice.appName}
                </p>
                <p className="text-[11px] text-white font-mono truncate mt-0.5">
                  {launchNotice.message}
                </p>
              </div>
              <button
                type="button"
                onClick={onDismissNotice}
                className="min-h-[36px] px-1 text-xs font-medium text-white underline underline-offset-4 hover:opacity-70 shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </footer>
        )}
      </div>
    </AndroidPhoneFrame>
  );
}
