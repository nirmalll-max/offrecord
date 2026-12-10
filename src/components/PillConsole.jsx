import React, { useState, useRef, useEffect } from 'react';
import {
  Plus,
  X,
  ArrowRight,
  ChevronDown,
  Lock,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  MapPin,
} from 'lucide-react';
import { POPULAR_TAGS, TARGET_COUNTRIES, VIBE_MOODS } from '../data/constants';
import AdUnit from './AdUnit';

function HandDrawnUnderline() {
  return (
    <svg
      viewBox="0 0 110 10"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-1.5 left-0 h-2 w-full text-[#F3EFE6]/70"
    >
      <path
        d="M2 6.5C28 2.5 76 1.5 108 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HandDrawnCtaLoop() {
  return (
    <svg
      viewBox="0 0 160 54"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-1.5 hidden h-[calc(100%+12px)] w-[calc(100%+12px)] sm:block"
    >
      <path
        d="M16 10C48 2 118 2 146 13C161 20 157 42 136 47C100 54 34 52 12 42C2 37 2 17 20 12"
        stroke="#F3EFE6"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="4 4"
        opacity="0.35"
      />
    </svg>
  );
}

export default function PillConsole({
  tags,
  onAddTag,
  onRemoveTag,
  mood,
  onChangeMood,
  matchScope,
  targetCountry,
  onSelectMatchScope,
  onChangeTargetCountry,
  countryUnlockRemainingMs,
  roomCode,
  onChangeRoomCode,
  turnstileVerified,
  onTurnstileVerified,
  onStartChat,
}) {
  const [tagInput, setTagInput] = useState('');
  const [showTagPopover, setShowTagPopover] = useState(false);
  const [showRoomCode, setShowRoomCode] = useState(Boolean(roomCode));
  const [isFocused, setIsFocused] = useState(false);

  const popoverRef = useRef(null);
  const turnstileRef = useRef(null);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setShowTagPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!turnstileSiteKey) {
      onTurnstileVerified?.(true);
      return;
    }

    if (window.turnstile && turnstileRef.current) {
      const widgetId = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        theme: 'dark',
        callback: () => onTurnstileVerified?.(true),
        'expired-callback': () => onTurnstileVerified?.(false),
      });
      return () => {
        if (window.turnstile && widgetId !== undefined) {
          window.turnstile.remove(widgetId);
        }
      };
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile && turnstileRef.current) {
        window.turnstile.render(turnstileRef.current, {
          sitekey: turnstileSiteKey,
          theme: 'dark',
          callback: () => onTurnstileVerified?.(true),
          'expired-callback': () => onTurnstileVerified?.(false),
        });
      }
    };
    document.head.appendChild(script);
  }, [turnstileSiteKey, onTurnstileVerified]);

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (tagInput.trim()) {
        onAddTag(tagInput);
        setTagInput('');
      }
    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      onRemoveTag(tags[tags.length - 1]);
    }
  };

  const isCountryUnlocked = countryUnlockRemainingMs > 0;
  const remainingMinutes = Math.ceil(countryUnlockRemainingMs / 60000);

  const handleScopeChange = (e) => {
    onSelectMatchScope(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (tagInput.trim()) {
      onAddTag(tagInput);
      setTagInput('');
    }
    if (!turnstileVerified) return;
    onStartChat();
  };

  return (
    <section className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center px-4 pb-8 pt-8 text-center sm:pt-14">
      {/* Editorial Headline & Subheadline */}
      <div className="mb-7 space-y-3">
        <div className="mx-auto inline-flex items-center gap-2 rounded-sm border border-[#2A2A2E] bg-[#161618] px-3 py-1 font-mono text-[11px] text-zinc-300 shadow-sm">
          <span className="relative inline-block font-medium text-[#F3EFE6]">
            0 sign-ups
            <HandDrawnUnderline />
          </span>
          <span className="text-zinc-600">•</span>
          <span>1-on-1 text only</span>
        </div>

        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-[56px] md:leading-[1.06]">
          Talk to someone{' '}
          <span className="font-editorial text-[1.12em] font-normal italic text-[#F3EFE6]">
            new.
          </span>
        </h1>

        <p className="mx-auto max-w-md text-sm text-zinc-400 sm:text-base">
          no accounts. no history. just two strangers talking.
        </p>
      </div>

      {/* Matte Signature Pill Bar */}
      <form onSubmit={handleSubmit} className="w-full max-w-2xl">
        <div
          className={`relative flex flex-col gap-2 rounded-2xl border bg-[#161618] p-2 transition-colors duration-150 sm:flex-row sm:items-center sm:rounded-full sm:p-1.5 ${
            isFocused
              ? 'border-zinc-500 shadow-[0_14px_36px_rgba(0,0,0,0.65)]'
              : 'border-[#2A2A2E] shadow-[0_10px_28px_rgba(0,0,0,0.55)]'
          }`}
        >
          {/* Left: + Quick-Pick Popover + Raw Stamped Tag Chips + Input */}
          <div className="relative flex min-w-0 flex-1 flex-wrap items-center gap-1.5 px-1.5">
            <div ref={popoverRef} className="relative">
              <button
                type="button"
                onClick={() => setShowTagPopover((v) => !v)}
                aria-label="pick popular tags"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#2A2A2E] bg-[#1E1E21] text-zinc-300 transition hover:border-zinc-500 hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>

              {showTagPopover && (
                <div className="absolute left-0 top-11 z-50 w-72 rounded-xl border border-[#2A2A2E] bg-[#161618] p-3 text-left shadow-[0_18px_40px_rgba(0,0,0,0.75)]">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      quick-pick tags
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowTagPopover(false)}
                      className="text-zinc-500 hover:text-zinc-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_TAGS.map((tag) => {
                      const active = tags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => (active ? onRemoveTag(tag) : onAddTag(tag))}
                          className={`rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-transform hover:-rotate-1 ${
                            active
                              ? 'border-[#F3EFE6] bg-[#F3EFE6] font-semibold text-[#0D0D0F]'
                              : 'border-[#2A2A2E] bg-[#1E1E21] text-zinc-300 hover:border-zinc-500 hover:text-white'
                          }`}
                        >
                          #{tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-sm border border-[#2A2A2E] bg-[#1E1E21] px-2 py-0.5 font-mono text-[11px] text-[#F3EFE6] transition-transform hover:-rotate-1"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => onRemoveTag(tag)}
                  aria-label={`Remove ${tag}`}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}

            <input
              type="text"
              value={tagInput}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder={tags.length ? 'add another...' : 'type an interest & hit enter...'}
              className="min-w-[140px] flex-1 bg-transparent py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>

          {/* Right: Scope Dropdown + Matte Cream CTA with hand-drawn loop */}
          <div className="flex items-center justify-between gap-2 border-t border-[#2A2A2E] pt-2 sm:border-t-0 sm:pt-0">
            <div className="relative flex items-center">
              <select
                value={matchScope}
                onChange={handleScopeChange}
                aria-label="Match Scope"
                className="appearance-none rounded-full border border-[#2A2A2E] bg-[#1E1E21] py-2 pl-3 pr-7 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 focus:outline-none"
              >
                <option value="worldwide" className="bg-[#161618] text-white">
                  🌍 worldwide (free)
                </option>
                <option value="country" className="bg-[#161618] text-white">
                  {isCountryUnlocked
                    ? `📍 pick country (${remainingMinutes}m)`
                    : '📍 pick country (unlock)'}
                </option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-zinc-400" />
            </div>

            <div className="relative">
              <HandDrawnCtaLoop />
              <button
                type="submit"
                disabled={!turnstileVerified}
                className="relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#F3EFE6] px-5 py-2.5 text-sm font-semibold text-[#0D0D0F] shadow-[0_4px_0_rgba(0,0,0,0.45)] transition-transform hover:-translate-y-0.5 hover:bg-white active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>Start Chat</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Specific Country Picker Bar */}
        {matchScope === 'country' && isCountryUnlocked && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#2A2A2E] bg-[#161618] px-3.5 py-2 text-xs text-zinc-200">
            <MapPin className="h-3.5 w-3.5 text-[#F3EFE6]" />
            <span>matching with people in:</span>
            <select
              value={targetCountry}
              onChange={(e) => onChangeTargetCountry(e.target.value)}
              className="rounded-md border border-[#2A2A2E] bg-[#1E1E21] px-2.5 py-1 text-xs font-medium text-white focus:outline-none"
            >
              {TARGET_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-[#161618]">
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
            <span className="font-mono text-[10px] text-zinc-400">
              • {remainingMinutes}m left
            </span>
          </div>
        )}
      </form>

      {/* 4 Selectable Vibe Mood Chips */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {VIBE_MOODS.map((item) => {
          const active = mood === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeMood(item.id)}
              className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 hover:-rotate-1 ${
                active
                  ? 'border-[#F3EFE6] bg-[#F3EFE6] text-[#0D0D0F] shadow-[0_3px_0_rgba(0,0,0,0.4)]'
                  : 'border-[#2A2A2E] bg-[#161618] text-zinc-300 hover:border-zinc-500 hover:text-white'
              }`}
            >
              <span>{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Collapsible Secret Room Code + Turnstile Check */}
      <div className="mt-4 flex flex-col items-center gap-2.5">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setShowRoomCode((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2E] bg-[#161618] px-3 py-1 text-xs text-zinc-400 transition hover:border-zinc-500 hover:text-zinc-200"
          >
            <KeyRound className="h-3 w-3 text-[#F3EFE6]" />
            <span>campus / secret room code</span>
            {roomCode && (
              <span className="rounded-sm bg-[#1E1E21] px-1.5 py-0.5 font-mono text-[10px] text-[#F3EFE6]">
                {roomCode}
              </span>
            )}
          </button>

          {turnstileSiteKey ? (
            <div ref={turnstileRef} className="min-h-[32px]" />
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2E] bg-[#161618] px-2.5 py-1 font-mono text-[10px] text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>bot check passed</span>
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
            </div>
          )}
        </div>

        {showRoomCode && (
          <div className="animate-slide-in flex items-center gap-2 rounded-xl border border-[#2A2A2E] bg-[#161618] px-3 py-2">
            <Lock className="h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              maxLength={18}
              value={roomCode}
              onChange={(e) => onChangeRoomCode(e.target.value.toUpperCase())}
              placeholder="e.g. NIGHT26 (or leave blank)"
              className="w-56 bg-transparent font-mono text-xs text-white placeholder:text-zinc-500 focus:outline-none"
            />
            {roomCode && (
              <button
                type="button"
                onClick={() => onChangeRoomCode('')}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Placement #1: 320x50 Banner Centered Below Vibe Mood Pills */}
      <div className="mt-6">
        <AdUnit size="320x50" />
      </div>
    </section>
  );
}
