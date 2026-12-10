import React, { useState, useEffect } from 'react';
import { X, MapPin, CheckCircle2, Clock } from 'lucide-react';
import AdUnit from './AdUnit';
import { TARGET_COUNTRIES } from '../data/constants';
import { ADS_CONFIG } from '../config/ads';

export default function CountryUnlockModal({
  isOpen,
  initialCountry = 'US',
  onClose,
  onUnlockComplete,
}) {
  const totalSeconds = ADS_CONFIG.countryUnlockCountdownSeconds || 10;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [selectedCountry, setSelectedCountry] = useState(initialCountry);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSecondsLeft(totalSeconds);
    setCompleted(false);
    setSelectedCountry(initialCountry || 'US');

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, totalSeconds, initialCountry]);

  if (!isOpen) return null;

  const progressPct = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="animate-pop-in relative w-full max-w-md rounded-2xl border border-[#2A2A2E] bg-[#161618] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="close modal"
          className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 transition hover:bg-[#1E1E21] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2A2E] bg-[#1E1E21] text-[#F3EFE6]">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              unlock country filter (60 mins)
            </h3>
            <p className="text-xs text-zinc-400">
              hang tight for 10s — keeps the servers free
            </p>
          </div>
        </div>

        <div className="mb-4">
          <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            pick a country
          </label>
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="w-full rounded-lg border border-[#2A2A2E] bg-[#1E1E21] px-3 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
          >
            {TARGET_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code} className="bg-[#161618]">
                {c.flag} {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Placement #4: 300x250 Ad Unit */}
        <div className="mb-4 flex justify-center">
          <AdUnit size="300x250" />
        </div>

        <div className="mb-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-zinc-300">
              {completed ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  ready to go
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5 text-[#F3EFE6]" />
                  unlocking in {secondsLeft}s...
                </>
              )}
            </span>
            <span className="font-mono text-[11px] text-zinc-400">{progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full border border-[#2A2A2E] bg-[#0D0D0F]">
            <div
              className="h-full rounded-full bg-[#F3EFE6] transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          disabled={!completed}
          onClick={() => onUnlockComplete(selectedCountry)}
          className="w-full rounded-full bg-[#F3EFE6] py-2.5 text-sm font-semibold text-[#0D0D0F] transition hover:bg-white disabled:cursor-not-allowed disabled:bg-[#1E1E21] disabled:text-zinc-500"
        >
          {completed ? 'turn on country filter →' : `wait ${secondsLeft}s...`}
        </button>
      </div>
    </div>
  );
}
