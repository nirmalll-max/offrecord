import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Camera,
  Flag,
  SkipForward,
  Send,
  Dices,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import { VIBE_MOODS } from '../data/constants';
import VibeDeck from './VibeDeck';
import ThisOrThatCard from './ThisOrThatCard';
import ScreenshotModal from './ScreenshotModal';
import AdUnit from './AdUnit';

export default function ChatRoom({
  peer,
  sharedTags = [],
  messages = [],
  isTyping = false,
  disconnected = false,
  muted = false,
  onToggleMute,
  onSendMessage,
  onTypingChange,
  onStartDuel,
  onPickDuel,
  onSkip,
  onNextStranger,
  onBackToLobby,
  onReportAndBlock,
  myGeoLabel,
}) {
  const [input, setInput] = useState('');
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [deckOpen, setDeckOpen] = useState(false);
  const [screenshotOpen, setScreenshotOpen] = useState(false);
  const [reportedToast, setReportedToast] = useState(false);

  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const skipTimeoutRef = useRef(null);

  const hostname =
    typeof window !== 'undefined' && window.location.hostname
      ? window.location.hostname
      : 'offrecord.pages.dev';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, disconnected]);

  useEffect(() => {
    return () => {
      clearTimeout(typingTimeoutRef.current);
      clearTimeout(skipTimeoutRef.current);
    };
  }, []);

  const peerMood = VIBE_MOODS.find((m) => m.id === peer?.mood) || VIBE_MOODS[0];
  const peerLocationText =
    peer?.incognito || !peer?.countryCode || peer?.countryCode === 'UN'
      ? '🌐 somewhere'
      : `${peer.flag || '🌐'} ${(peer.countryName || peer.countryCode).toLowerCase()}`;

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInput(val);
    onTypingChange?.(true);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      onTypingChange?.(false);
    }, 1100);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || disconnected) return;
    onSendMessage(input.trim());
    setInput('');
    onTypingChange?.(false);
  };

  const handleSkipClick = () => {
    if (!confirmSkip) {
      setConfirmSkip(true);
      clearTimeout(skipTimeoutRef.current);
      skipTimeoutRef.current = setTimeout(() => setConfirmSkip(false), 3200);
      return;
    }
    setConfirmSkip(false);
    onSkip();
  };

  const handleReportClick = () => {
    setReportedToast(true);
    setTimeout(() => {
      setReportedToast(false);
      onReportAndBlock();
    }, 650);
  };

  const handleIcebreakerSend = (prompt) => {
    onSendMessage(prompt);
    setDeckOpen(false);
  };

  const handleDuelLaunch = (duelTemplate) => {
    onStartDuel(duelTemplate);
    setDeckOpen(false);
  };

  return (
    <section className="relative z-20 mx-auto flex h-[calc(100dvh-65px)] w-full max-w-3xl flex-col px-2 pb-2 pt-2 sm:px-4 sm:pb-4">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#2A2A2E] bg-[#161618] shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        {/* Sticky Connection Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2A2E] bg-[#161618] px-3.5 py-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
              <p className="truncate text-xs font-medium text-white sm:text-sm">
                talking to someone from{' '}
                <span className="font-mono text-[#F3EFE6]">{peerLocationText}</span>
              </p>
              <span className="rounded-sm border border-[#2A2A2E] bg-[#1E1E21] px-2 py-0.5 text-[10px] font-medium text-zinc-300">
                {peerMood.emoji} {peerMood.label}
              </span>
            </div>

            {sharedTags.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                <span className="font-mono text-[10px] text-zinc-500">both into:</span>
                {sharedTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-sm border border-[#2A2A2E] bg-[#1E1E21] px-2 py-0.5 font-mono text-[10px] text-[#F3EFE6]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'unmute sounds' : 'mute sounds'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#2A2A2E] bg-[#1E1E21] text-zinc-300 transition hover:border-zinc-500 hover:text-white"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5 text-zinc-500" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setScreenshotOpen(true)}
              title="save chat snippet"
              className="flex h-8 items-center gap-1 rounded-full border border-[#2A2A2E] bg-[#1E1E21] px-2.5 text-xs text-zinc-200 transition hover:border-zinc-500 hover:text-white"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleReportClick}
              title="report & block"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#2A2A2E] bg-[#1E1E21] text-zinc-300 transition hover:border-rose-400/60 hover:text-rose-300"
            >
              <Flag className="h-3.5 w-3.5" />
            </button>

            {!disconnected && (
              <button
                type="button"
                onClick={handleSkipClick}
                className={`flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition ${
                  confirmSkip
                    ? 'border-amber-400 bg-amber-400 text-[#0D0D0F]'
                    : 'border-[#F3EFE6] bg-[#F3EFE6] text-[#0D0D0F] hover:bg-white'
                }`}
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span>{confirmSkip ? 'sure?' : 'skip'}</span>
              </button>
            )}
          </div>
        </div>

        {reportedToast && (
          <div className="border-b border-[#2A2A2E] bg-[#1E1E21] px-4 py-1.5 text-center font-mono text-[11px] text-rose-300">
            blocked. finding someone else...
          </div>
        )}

        {/* Message Stream */}
        <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#0D0D0F] px-3.5 py-4 sm:px-5">
          <div className="mb-4 text-center font-mono text-[11px] text-zinc-500">
            nothing here is saved • say hey or open the deck 🎲
          </div>

          {messages.map((msg) => {
            if (msg.kind === 'duel') {
              return (
                <ThisOrThatCard
                  key={msg.id}
                  duel={msg.duel}
                  onPick={onPickDuel}
                />
              );
            }

            const isMe = msg.from === 'me';
            return (
              <div
                key={msg.id}
                className={`animate-slide-in flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[72%] ${
                    isMe
                      ? 'rounded-br-sm bg-[#F3EFE6] font-medium text-[#0D0D0F]'
                      : 'rounded-bl-sm border border-[#2A2A2E] bg-[#1E1E21] text-zinc-100'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {isTyping && !disconnected && (
            <div className="animate-slide-in flex items-center gap-2 text-xs text-zinc-400">
              <span className="flex items-center gap-1 rounded-full border border-[#2A2A2E] bg-[#161618] px-3 py-1.5 font-mono text-[11px]">
                stranger is typing...
              </span>
            </div>
          )}

          {/* Disconnected Summary Card + Placement #3: 300x250 Ad Unit */}
          {disconnected && (
            <div className="animate-pop-in mx-auto my-4 max-w-md rounded-xl border border-[#2A2A2E] bg-[#161618] p-5 text-center shadow-[0_14px_36px_rgba(0,0,0,0.6)]">
              <p className="text-base font-semibold text-white">
                stranger disconnected
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                chat cleared. want to meet someone else?
              </p>

              <div className="my-4 flex justify-center">
                <AdUnit size="300x250" />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={onNextStranger}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#F3EFE6] px-5 py-2.5 text-sm font-semibold text-[#0D0D0F] transition hover:bg-white"
                >
                  <span>next stranger</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onBackToLobby}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-[#2A2A2E] bg-[#1E1E21] px-4 py-2.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>change tags</span>
                </button>
              </div>
            </div>
          )}

          <div className="pt-2 text-center font-mono text-[10px] text-zinc-600 select-none">
            chat on {hostname}
          </div>
          <div ref={bottomRef} />
        </div>

        {/* Bottom Input + Expandable Vibe Deck */}
        {!disconnected && (
          <div className="border-t border-[#2A2A2E] bg-[#161618] p-2.5 sm:p-3.5">
            <VibeDeck
              isOpen={deckOpen}
              onClose={() => setDeckOpen(false)}
              onSendIcebreaker={handleIcebreakerSend}
              onStartDuel={handleDuelLaunch}
            />

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDeckOpen((v) => !v)}
                className={`flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${
                  deckOpen
                    ? 'border-[#F3EFE6] bg-[#F3EFE6] text-[#0D0D0F]'
                    : 'border-[#2A2A2E] bg-[#1E1E21] text-zinc-200 hover:border-zinc-500'
                }`}
              >
                <Dices className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">deck</span>
              </button>

              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder="say something..."
                className="h-10 min-w-0 flex-1 rounded-full border border-[#2A2A2E] bg-[#1E1E21] px-4 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
              />

              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EFE6] text-[#0D0D0F] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      <ScreenshotModal
        isOpen={screenshotOpen}
        onClose={() => setScreenshotOpen(false)}
        messages={messages}
        myLabel={myGeoLabel}
        peerLabel={peerLocationText}
        moodLabel={`${peerMood.emoji} ${peerMood.label}`}
      />
    </section>
  );
}
