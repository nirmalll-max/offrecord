import React from 'react';
import { Check, Lock } from 'lucide-react';

export default function ThisOrThatCard({ duel, onPick }) {
  const myPick = duel.myPick;
  const peerPick = duel.peerPick;
  const revealed = Boolean(myPick && peerPick);
  const matched = revealed && myPick === peerPick;

  return (
    <div className="animate-pop-in mx-auto my-2 w-full max-w-sm rounded-xl border border-[#2A2A2E] bg-[#161618] p-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
      {/* Header */}
      <div className="mb-2.5 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
          this or that
        </span>
        {revealed ? (
          <span
            className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              matched
                ? 'border-[#F3EFE6] bg-[#F3EFE6] text-[#0D0D0F]'
                : 'border-[#2A2A2E] bg-[#1E1E21] text-zinc-200'
            }`}
          >
            {matched ? 'same pick!' : 'split vote'}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-500">
            <Lock className="h-2.5 w-2.5" />
            {myPick ? 'waiting on them...' : 'tap yours secretly'}
          </span>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { key: 'A', label: duel.optionA, emoji: duel.emojiA },
          { key: 'B', label: duel.optionB, emoji: duel.emojiB },
        ].map((opt) => {
          const isMyPick = myPick === opt.key;
          const isPeerPick = revealed && peerPick === opt.key;

          return (
            <button
              key={opt.key}
              type="button"
              disabled={Boolean(myPick)}
              onClick={() => onPick(duel.duelId, opt.key)}
              className={`relative flex flex-col items-center justify-center rounded-lg border p-3 text-center transition-all duration-150 ${
                revealed
                  ? isMyPick && isPeerPick
                    ? 'border-[#F3EFE6] bg-[#1E1E21]'
                    : isMyPick || isPeerPick
                    ? 'border-zinc-500 bg-[#1E1E21]'
                    : 'border-[#2A2A2E] bg-[#0D0D0F] opacity-45'
                  : isMyPick
                  ? 'border-[#F3EFE6] bg-[#1E1E21]'
                  : myPick
                  ? 'border-[#2A2A2E] bg-[#0D0D0F] opacity-55'
                  : 'border-[#2A2A2E] bg-[#1E1E21] hover:-rotate-1 hover:border-zinc-400 active:scale-[0.98]'
              }`}
            >
              <span className="mb-1 text-xl">{opt.emoji}</span>
              <span className="text-xs font-medium leading-tight text-white">
                {opt.label}
              </span>

              <div className="mt-2 flex min-h-[18px] flex-wrap items-center justify-center gap-1">
                {isMyPick && (
                  <span className="inline-flex items-center gap-0.5 rounded-sm bg-[#F3EFE6] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#0D0D0F]">
                    <Check className="h-2.5 w-2.5" /> you
                  </span>
                )}
                {isPeerPick && (
                  <span className="inline-flex items-center gap-0.5 rounded-sm border border-[#2A2A2E] bg-[#0D0D0F] px-1.5 py-0.5 font-mono text-[9px] text-zinc-200">
                    stranger
                  </span>
                )}
                {!revealed && !isMyPick && peerPick && !myPick && (
                  <span className="font-mono text-[9px] text-zinc-500">?</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {!revealed && peerPick && !myPick && (
        <p className="mt-2 text-center font-mono text-[10px] text-[#F3EFE6]">
          they already picked — tap yours to flip!
        </p>
      )}
    </div>
  );
}
