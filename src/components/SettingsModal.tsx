import { useMemo, useState } from 'react';
import {
  DeviceAppSample,
  LauncherSettings,
  PREVIEW_DEVICE_APPS,
  ROW_SPACING_MAX,
  ROW_SPACING_MIN,
  TEXT_SIZE_MAX,
  TEXT_SIZE_MIN,
} from '../types/launcher';
import { createAppId } from '../utils/storage';
import {
  ROW_SPACING_OPTIONS,
  TEXT_SIZE_OPTIONS,
  findNearestIndex,
} from '../utils/sizing';
import { AndroidPhoneFrame } from './AndroidPhoneFrame';

interface SettingsModalProps {
  settings: LauncherSettings;
  onUpdateSettings: (next: LauncherSettings) => void;
  onClose: () => void;
}

type SettingsTab = 'apps' | 'display';

export function SettingsModal({
  settings,
  onUpdateSettings,
  onClose,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('apps');

  const selectedPackages = useMemo(
    () => new Set(settings.apps.map((app) => app.packageName)),
    [settings.apps]
  );

  const appsTextClass =
    TEXT_SIZE_OPTIONS[findNearestIndex(TEXT_SIZE_OPTIONS, settings.textSize)]
      .className;
  const appsGapClass =
    ROW_SPACING_OPTIONS[
      findNearestIndex(ROW_SPACING_OPTIONS, settings.rowSpacing)
    ].gapClass;

  const toggleApp = (deviceApp: DeviceAppSample) => {
    if (selectedPackages.has(deviceApp.packageName)) {
      onUpdateSettings({
        ...settings,
        apps: settings.apps.filter(
          (app) => app.packageName !== deviceApp.packageName
        ),
      });
      return;
    }

    onUpdateSettings({
      ...settings,
      apps: [
        ...settings.apps,
        {
          id: createAppId(deviceApp.packageName),
          name: deviceApp.name,
          packageName: deviceApp.packageName,
          visible: true,
        },
      ],
    });
  };

  return (
    <AndroidPhoneFrame onBack={onClose} onHome={onClose}>
      <div className="flex-1 min-h-0 flex flex-col bg-black text-white overflow-hidden">
        <div className="px-4 pt-4 pb-2 shrink-0">
          <div
            role="tablist"
            aria-label="Settings sections"
            className="grid grid-cols-2 gap-1 p-1 bg-neutral-950 border border-white/15 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'apps'}
              onClick={() => setActiveTab('apps')}
              className={`min-h-[38px] px-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                activeTab === 'apps'
                  ? 'bg-white text-black'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              Apps
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'display'}
              onClick={() => setActiveTab('display')}
              className={`min-h-[38px] px-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                activeTab === 'display'
                  ? 'bg-white text-black'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              Display
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-6 pt-2">
          {activeTab === 'apps' && (
            <div className={`grid grid-cols-1 ${appsGapClass}`}>
              {PREVIEW_DEVICE_APPS.map((deviceApp) => {
                const isSelected = selectedPackages.has(deviceApp.packageName);
                return (
                  <button
                    key={deviceApp.packageName}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleApp(deviceApp)}
                    className={`w-full px-3 py-1 text-left font-semibold tracking-[0.01em] rounded-lg transition-colors duration-150 cursor-pointer flex items-center min-w-0 ${appsTextClass} ${
                      isSelected
                        ? 'bg-white text-black'
                        : 'bg-black text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="truncate">{deviceApp.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'display' && (
            <div className="space-y-4">
              <section className="p-4 bg-neutral-950 border border-white/15 rounded-xl space-y-5">
                <label className="block space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-white">
                      App Text Size
                    </span>
                    <span className="text-xs font-mono text-white/75 tabular-nums">
                      {settings.textSize}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={TEXT_SIZE_MIN}
                    max={TEXT_SIZE_MAX}
                    step={2}
                    value={settings.textSize}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        textSize: Number(e.target.value),
                      })
                    }
                    className="w-full h-2 accent-white cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[11px] text-white/50 tabular-nums">
                    <span>{TEXT_SIZE_MIN}px</span>
                    <span>{TEXT_SIZE_MAX}px</span>
                  </div>
                </label>

                <label className="block space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-white">
                      Row Spacing
                    </span>
                    <span className="text-xs font-mono text-white/75 tabular-nums">
                      {settings.rowSpacing}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={ROW_SPACING_MIN}
                    max={ROW_SPACING_MAX}
                    step={2}
                    value={settings.rowSpacing}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        rowSpacing: Number(e.target.value),
                      })
                    }
                    className="w-full h-2 accent-white cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[11px] text-white/50 tabular-nums">
                    <span>{ROW_SPACING_MIN}px</span>
                    <span>{ROW_SPACING_MAX}px</span>
                  </div>
                </label>
              </section>
            </div>
          )}
        </div>
      </div>
    </AndroidPhoneFrame>
  );
}
