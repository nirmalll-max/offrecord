import React, { useEffect, useState } from 'react';
import { X, Radio } from 'lucide-react';
import AdUnit from './AdUnit';
import { VIBE_MOODS, TARGET_COUNTRIES } from '../data/constants';

export default function WaitingRadar({
  tags = [],
  mood,
  matchScope,
  targetCountry,
  roomCode,
  onCancel,
}) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const moodInfo = VIBE_MOODS.find((m) => m.id === mood) || VIBE_MOODS[0];
  const countryInfo = TARGET_COUNTRIES.find((c) => c.code === targetCountry);

  return (
    <section className="relative z-20 mx-auto flex w-full max-w-xl flex-col items-center px-4 py-8 sm:py-12">
      <div className="w-full rounded-2xl border border-[#2A2A2E] bg-[#161618] p-6 text-center shadow-[0_18px_48px_rgba(0,0,0,0.6)] sm:p-8">
        {/* Matte Orbital Radar */}
        <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-[#2A2A2E]" />
          <div className="absolute inset-3 rounded-full border border-[#2A2A2E]" />
          <div className="absolute inset-0 animate-radar-spin rounded-full bg-[conic-gradient(from_0deg,rgba(243,239,230,0.22),transparent_50%)]" />

          <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[#2A2A2E] bg-[#1E1E21]">
            <Radio className="h-5 w-5 text-[#F3EFE6]" />
          </div>
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          looking for someone{' '}
          <span className="font-editorial text-[1.15em] font-normal italic text-[#F3EFE6]">
            awake...
          </span>
        </h2>
        <p className="mt-1.5 text-xs text-zinc-400 sm:text-sm">
          {seconds < 4
            ? 'checking matching tags & vibe first...'
            : 'widening search to anyone up right now...'}
        </p>

        {/* Active Constraints */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          <span className="rounded-sm border border-[#2A2A2E] bg-[#1E1E21] px-2.5 py-1 text-[11px] text-zinc-200">
            {moodInfo.emoji} {moodInfo.label}
          </span>
          <span className="rounded-sm border border-[#2A2A2E] bg-[#1E1E21] px-2.5 py-1 text-[11px] text-zinc-200">
            {matchScope === 'country' && countryInfo
              ? `${countryInfo.flag} ${countryInfo.name.toLowerCase()}`
              : '🌍 worldwide'}
          </span>
          {roomCode && (
            <span className="rounded-sm border border-[#F3EFE6]/40 bg-[#1E1E21] px-2.5 py-1 font-mono text-[11px] text-[#F3EFE6]">
              room: {roomCode}
            </span>
          )}
          {tags.map((t) => (
            <span
              key={t}
              className="rounded-sm border border-[#2A2A2E] bg-[#0D0D0F] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
            >
              #{t}
            </span>
          ))}
        </div>

        <div className="mt-3 font-mono text-[11px] text-zinc-500">
          {String(Math.floor(seconds / 60)).padStart(2, '0')}:
          {String(seconds % 60).padStart(2, '0')}
        </div>

        {/* Placement #2: 300x250 Ad Banner */}
        <div className="mt-6 flex justify-center">
          <AdUnit size="300x250" />
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2E] bg-[#1E1E21] px-5 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
          nevermind, go back
        </button>
      </div>
    </section>
  );
}
