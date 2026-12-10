import React, { useState } from 'react';
import { Dices, Zap, X, Send } from 'lucide-react';
import { ICEBREAKER_CATEGORIES, THIS_OR_THAT_DUELS } from '../data/constants';

export default function VibeDeck({ isOpen, onClose, onSendIcebreaker, onStartDuel }) {
  const [mode, setMode] = useState('icebreakers');
  const [activeCategory, setActiveCategory] = useState(ICEBREAKER_CATEGORIES[0].id);

  if (!isOpen) return null;

  const currentCat =
    ICEBREAKER_CATEGORIES.find((c) => c.id === activeCategory) || ICEBREAKER_CATEGORIES[0];

  return (
    <div className="animate-slide-in mb-2 overflow-hidden rounded-xl border border-[#2A2A2E] bg-[#161618] shadow-[0_14px_36px_rgba(0,0,0,0.65)]">
      <div className="flex items-center justify-between border-b border-[#2A2A2E] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode('icebreakers')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
              mode === 'icebreakers'
                ? 'bg-[#F3EFE6] text-[#0D0D0F]'
                : 'text-zinc-300 hover:bg-[#1E1E21]'
            }`}
          >
            <Dices className="h-3.5 w-3.5" />
            questions
          </button>
          <button
            type="button"
            onClick={() => setMode('duels')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
              mode === 'duels'
                ? 'bg-[#F3EFE6] text-[#0D0D0F]'
                : 'text-zinc-300 hover:bg-[#1E1E21]'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            this or that
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="close deck"
          className="rounded-full p-1 text-zinc-400 transition hover:bg-[#1E1E21] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {mode === 'icebreakers' ? (
        <div className="p-3">
          <div className="no-scrollbar mb-2.5 flex items-center gap-1.5 overflow-x-auto">
            {ICEBREAKER_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 rounded-sm border px-2.5 py-1 font-mono text-[11px] transition ${
                  activeCategory === cat.id
                    ? 'border-[#F3EFE6] bg-[#1E1E21] text-[#F3EFE6]'
                    : 'border-[#2A2A2E] bg-[#0D0D0F] text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
            {currentCat.prompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSendIcebreaker(prompt)}
                className="group flex w-full items-center justify-between gap-2 rounded-lg border border-[#2A2A2E] bg-[#1E1E21] px-3 py-2 text-left text-xs text-zinc-200 transition hover:border-zinc-500"
              >
                <span className="leading-snug">{prompt}</span>
                <Send className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition group-hover:text-[#F3EFE6]" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-3">
          <p className="mb-2 text-[11px] text-zinc-400">
            drop a quick 1-tap duel in chat — both picks flip at the same time.
          </p>
          <div className="grid max-h-44 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {THIS_OR_THAT_DUELS.map((duel) => (
              <button
                key={duel.id}
                type="button"
                onClick={() => onStartDuel(duel)}
                className="flex items-center justify-between rounded-lg border border-[#2A2A2E] bg-[#1E1E21] px-3 py-2 text-left text-xs transition hover:-rotate-1 hover:border-zinc-500"
              >
                <span className="truncate font-medium text-white">
                  {duel.emojiA} {duel.optionA}{' '}
                  <span className="text-zinc-500">vs</span> {duel.emojiB} {duel.optionB}
                </span>
                <Zap className="ml-2 h-3.5 w-3.5 shrink-0 text-[#F3EFE6]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
