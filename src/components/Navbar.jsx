import React from 'react';
import { Globe, EyeOff } from 'lucide-react';

export default function Navbar({
  onlineCount = 864,
  countryCount = 35,
  geo,
  incognito,
  onToggleIncognito,
  onLogoClick,
  isDemoMode,
}) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#2A2A2E] bg-[#0D0D0F]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Editorial Indie Brand Title */}
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#2A2A2E] bg-[#161618] font-editorial text-lg italic text-[#F3EFE6] shadow-[0_2px_0_rgba(0,0,0,0.5)] transition-transform duration-150 group-hover:-rotate-2">
            or
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-semibold tracking-tight text-white sm:text-lg">
                offrecord
              </span>
              <span className="hidden rounded-sm border border-[#2A2A2E] bg-[#161618] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-400 sm:inline-block">
                {isDemoMode ? 'demo' : 'live'}
              </span>
            </div>
          </div>
        </button>

        {/* Right: Live Online Pill + Location / Incognito Toggle */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div
            className="flex items-center gap-2 rounded-full border border-[#2A2A2E] bg-[#161618] px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 sm:px-3"
            title="people currently awake"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
            <span className="whitespace-nowrap">
              <strong className="font-semibold text-white">{onlineCount.toLocaleString()}</strong>{' '}
              <span className="hidden xs:inline">online</span>
              <span className="mx-1 text-zinc-600">•</span>
              <strong className="font-semibold text-white">{countryCount}</strong>{' '}
              <span className="hidden sm:inline">countries</span>
              <span className="sm:hidden">cc</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleIncognito}
            aria-pressed={incognito}
            title={
              incognito
                ? 'incognito is on — click to show your country'
                : 'click to hide your country'
            }
            className={`group flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 ${
              incognito
                ? 'border-[#F3EFE6] bg-[#F3EFE6] text-[#0D0D0F]'
                : 'border-[#2A2A2E] bg-[#161618] text-zinc-200 hover:border-zinc-500 hover:bg-[#1E1E21]'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {incognito ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">hidden</span>
                </>
              ) : (
                <>
                  <span className="text-sm leading-none">{geo?.flag || '🌐'}</span>
                  <span className="hidden max-w-[96px] truncate sm:inline">
                    {geo?.countryName || 'detecting...'}
                  </span>
                </>
              )}
            </span>

            <span
              className={`h-3 w-[1px] ${
                incognito ? 'bg-[#0D0D0F]/25' : 'bg-[#2A2A2E]'
              }`}
            />

            <span
              className={`flex items-center gap-1 font-mono text-[10px] uppercase tracking-wide ${
                incognito ? 'text-[#0D0D0F]' : 'text-zinc-400 group-hover:text-zinc-200'
              }`}
            >
              <Globe className="h-3 w-3" />
              <span className="hidden md:inline">incognito</span>
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  incognito ? 'bg-[#0D0D0F]' : 'bg-zinc-600'
                }`}
              />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
