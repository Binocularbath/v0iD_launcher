import { ReactNode, useEffect, useState } from 'react';
import { BatteryFull, Signal, Wifi } from 'lucide-react';

interface AndroidPhoneFrameProps {
  children: ReactNode;
  onBack?: () => void;
  onHome?: () => void;
}

export function AndroidPhoneFrame({
  children,
  onBack,
  onHome,
}: AndroidPhoneFrameProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 15000);
    return () => window.clearInterval(interval);
  }, []);

  const statusTimeString = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return (
    <div className="min-h-[100dvh] w-full bg-black sm:bg-neutral-950 flex items-center justify-center sm:p-6">
      {/* Full-bleed on actual phones; realistic Android device frame on larger viewports */}
      <div className="relative h-[100dvh] w-full sm:h-[min(780px,calc(100dvh-3rem))] sm:w-auto sm:aspect-[9/19.5] sm:max-w-[380px] shrink-0">
        {/* Hardware side buttons (desktop preview only) */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -right-[3px] top-[156px] h-16 w-[3px] rounded-r bg-neutral-700"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -right-[3px] top-[244px] h-10 w-[3px] rounded-r bg-neutral-700"
        />

        <div className="h-full w-full flex flex-col bg-black sm:rounded-[2.75rem] sm:border-[8px] sm:border-neutral-800 sm:ring-1 sm:ring-white/15 sm:shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
          {/* Android status bar with punch-hole camera (desktop preview only) */}
          <div
            aria-hidden="true"
            className="hidden sm:flex relative items-center justify-between h-9 px-6 bg-black text-white/90 shrink-0 select-none"
          >
            <span className="text-[11px] font-medium tabular-nums tracking-tight">
              {statusTimeString}
            </span>
            <span className="absolute left-1/2 -translate-x-1/2 top-2.5 w-3 h-3 rounded-full bg-neutral-900 ring-1 ring-white/10" />
            <div className="flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5" strokeWidth={2} />
              <Signal className="w-3.5 h-3.5" strokeWidth={2} />
              <BatteryFull className="w-4 h-4" strokeWidth={1.75} />
            </div>
          </div>

          {/* Screen content */}
          <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-black text-white">
            {children}
          </div>

          {/* Standard Android 3-button navigation bar (desktop preview only) */}
          <nav
            aria-label="Android navigation bar"
            className="hidden sm:grid grid-cols-3 items-center h-12 px-6 bg-black border-t border-white/10 shrink-0"
          >
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onBack}
                aria-label="Back"
                title="Back"
                className="min-h-[40px] min-w-[56px] flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 active:bg-white/20 transition-colors duration-150 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M16 5L6 12l10 7V5z" />
                </svg>
              </button>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={onHome}
                aria-label="Home"
                title="Home"
                className="min-h-[40px] min-w-[56px] flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 active:bg-white/20 transition-colors duration-150 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="7" />
                </svg>
              </button>
            </div>

            <div className="flex justify-center">
              <span
                aria-hidden="true"
                className="min-h-[40px] min-w-[56px] flex items-center justify-center text-white/45"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="6" y="6" width="12" height="12" rx="1.5" />
                </svg>
              </span>
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
