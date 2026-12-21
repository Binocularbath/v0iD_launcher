import { useEffect, useRef, useState } from 'react';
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
  onAppInfo: (app: LauncherApp) => void;
  onUninstallApp: (app: LauncherApp) => void;
  launchNotice: { appName: string; target: string; message: string } | null;
  onDismissNotice: () => void;
}

export function HomeScreen({
  settings,
  onOpenSettings,
  onLaunchApp,
  onAppInfo,
  onUninstallApp,
  launchNotice,
  onDismissNotice,
}: HomeScreenProps) {
  const [selectedMenuApp, setSelectedMenuApp] = useState<LauncherApp | null>(
    null
  );
  const [isShadeOpen, setIsShadeOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const mainRef = useRef<HTMLElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);
  const pointerStartRef = useRef<{
    x: number;
    y: number;
    startedAtTop: boolean;
  } | null>(null);
  const shadeStartYRef = useRef<number | null>(null);
  const lastEmptyTapRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const visibleApps = settings.apps.filter((app) => app.visible);
  const textClass =
    TEXT_SIZE_OPTIONS[findNearestIndex(TEXT_SIZE_OPTIONS, settings.textSize)]
      .className;
  const gapClass =
    ROW_SPACING_OPTIONS[
      findNearestIndex(ROW_SPACING_OPTIONS, settings.rowSpacing)
    ].gapClass;

  const handleBack = () => {
    if (isLocked) {
      setIsLocked(false);
      return;
    }
    if (selectedMenuApp) {
      setSelectedMenuApp(null);
      return;
    }
    if (isShadeOpen) {
      setIsShadeOpen(false);
      return;
    }
    if (launchNotice) {
      onDismissNotice();
    }
  };

  const handleHome = () => {
    setIsLocked(false);
    setSelectedMenuApp(null);
    setIsShadeOpen(false);
    onDismissNotice();
  };

  const handleRootPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isLocked || isShadeOpen || selectedMenuApp) return;
    const scrollTop = mainRef.current?.scrollTop ?? 0;
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startedAtTop: scrollTop <= 2,
    };
  };

  const handleRootPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start) return;
    if (
      Math.abs(e.clientX - start.x) > 10 ||
      Math.abs(e.clientY - start.y) > 10
    ) {
      clearLongPress();
    }
  };

  const handleRootPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start || isLocked || isShadeOpen || selectedMenuApp) return;

    const deltaX = e.clientX - start.x;
    const deltaY = e.clientY - start.y;

    if (
      start.startedAtTop &&
      deltaY > 64 &&
      deltaY > Math.abs(deltaX) * 1.4
    ) {
      clearLongPress();
      setIsShadeOpen(true);
    }
  };

  const handleAppPointerDown = (app: LauncherApp) => {
    clearLongPress();
    longPressedRef.current = false;
    longPressTimerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      setSelectedMenuApp(app);
    }, 500);
  };

  const handleEmptySpaceTap = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;

    const now = Date.now();
    if (now - lastEmptyTapRef.current < 320) {
      lastEmptyTapRef.current = 0;
      setSelectedMenuApp(null);
      setIsShadeOpen(false);
      setIsLocked(true);
    } else {
      lastEmptyTapRef.current = now;
    }
  };

  const handleShadePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    shadeStartYRef.current = e.clientY;
  };

  const handleShadePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const startY = shadeStartYRef.current;
    shadeStartYRef.current = null;
    if (startY !== null && startY - e.clientY > 40) {
      setIsShadeOpen(false);
    }
  };

  const hasDismissibleOverlay =
    isLocked || Boolean(selectedMenuApp) || isShadeOpen || Boolean(launchNotice);

  return (
    <AndroidPhoneFrame
      onBack={hasDismissibleOverlay ? handleBack : undefined}
      onHome={handleHome}
    >
      <div
        onPointerDown={handleRootPointerDown}
        onPointerMove={handleRootPointerMove}
        onPointerUp={handleRootPointerUp}
        onPointerCancel={() => {
          pointerStartRef.current = null;
          clearLongPress();
        }}
        className="relative flex-1 min-h-0 w-full bg-black text-white flex flex-col px-6 py-4 overflow-hidden select-none"
      >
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

        <main
          ref={mainRef}
          onClick={handleEmptySpaceTap}
          className="flex-1 min-h-0 flex flex-col overflow-y-auto py-2"
        >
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
                  onPointerDown={() => handleAppPointerDown(app)}
                  onPointerUp={clearLongPress}
                  onPointerLeave={clearLongPress}
                  onPointerCancel={clearLongPress}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    clearLongPress();
                    setSelectedMenuApp(app);
                  }}
                  onClick={() => {
                    if (longPressedRef.current) {
                      longPressedRef.current = false;
                      return;
                    }
                    onLaunchApp(app);
                  }}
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

        {selectedMenuApp && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedMenuApp.name} options`}
            onClick={() => setSelectedMenuApp(null)}
            className="absolute inset-0 bg-black/80 flex items-end p-4 z-20"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-black border border-white/25 rounded-2xl p-4 space-y-2"
            >
              <p className="text-base font-semibold text-white truncate px-2 pb-1">
                {selectedMenuApp.name}
              </p>
              <button
                type="button"
                onClick={() => {
                  const app = selectedMenuApp;
                  setSelectedMenuApp(null);
                  onAppInfo(app);
                }}
                className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-white bg-neutral-950 border border-white/15 rounded-xl hover:bg-white hover:text-black transition-colors duration-150 cursor-pointer"
              >
                App Info
              </button>
              <button
                type="button"
                onClick={() => {
                  const app = selectedMenuApp;
                  setSelectedMenuApp(null);
                  onUninstallApp(app);
                }}
                className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-white bg-neutral-950 border border-white/15 rounded-xl hover:bg-white hover:text-black transition-colors duration-150 cursor-pointer"
              >
                Uninstall
              </button>
              <button
                type="button"
                onClick={() => setSelectedMenuApp(null)}
                className="w-full min-h-[40px] px-3 text-center text-xs font-medium text-white/65 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {isShadeOpen && (
          <div
            role="dialog"
            aria-label="Notification shade"
            onPointerDown={handleShadePointerDown}
            onPointerUp={handleShadePointerUp}
            onClick={() => setIsShadeOpen(false)}
            className="absolute inset-0 bg-black flex flex-col justify-between p-6 z-30 border-b border-white/20"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium text-white/55 tracking-wide uppercase">
                Notifications
              </p>
              <p className="text-sm text-white/80">No notifications</p>
            </div>
            <div className="flex flex-col items-center gap-2 pb-1">
              <span className="text-[11px] text-white/45">
                Tap or swipe up to close
              </span>
              <span className="w-12 h-1 rounded-full bg-white/35" />
            </div>
          </div>
        )}

        {isLocked && (
          <button
            type="button"
            aria-label="Screen locked. Tap to wake."
            onClick={() => setIsLocked(false)}
            className="absolute inset-0 bg-black z-40 cursor-pointer"
          />
        )}
      </div>
    </AndroidPhoneFrame>
  );
}
