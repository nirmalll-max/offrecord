import React from 'react';
import { Disc3 } from 'lucide-react';

const RAW_TAGS = ['2am', 'music', 'vent', 'films', 'coding'];

function HandDrawnCircleSvg() {
  return (
    <svg
      viewBox="0 0 180 64"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+12px)] w-[calc(100%+16px)]"
    >
      <path
        d="M12 34C10 14 54 6 98 8C144 10 172 18 168 35C164 51 122 57 76 55C34 53 7 45 16 26"
        stroke="#E4DFD3"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="3 2"
        opacity="0.72"
      />
    </svg>
  );
}

function HandDrawnSquiggleSvg() {
  return (
    <svg
      viewBox="0 0 120 14"
      fill="none"
      aria-hidden="true"
      className="mt-1 h-2.5 w-24 text-[#F3EFE6]/70"
    >
      <path
        d="M2 8C16 2 28 12 42 6C56 1 69 12 83 6C97 1 108 10 118 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HeroCollage({ onPickTag, activeTags = [] }) {
  return (
    <>
      {/* Desktop Scrapbook Clippings (Flanking Left & Right sides) */}
      <div className="pointer-events-none fixed inset-0 z-10 mx-auto hidden max-w-[1440px] lg:block">
        {/* LEFT COLUMN */}
        {/* 1. Thermal Receipt / Ticket Stub Card */}
        <div
          style={{ '--tw-rotate': '-4deg' }}
          className="pointer-events-auto absolute left-6 top-[16%] w-64 -rotate-[4deg] animate-float-slow bg-[#F3EFE6] px-4 pb-5 pt-3.5 text-[#18181B] shadow-[0_14px_30px_rgba(0,0,0,0.6)] receipt-edge xl:left-12"
        >
          <div className="mb-2 flex items-center justify-between border-b border-dashed border-zinc-400/70 pb-1.5 font-mono text-[10px] tracking-tight text-zinc-600">
            <span>STUB #0419</span>
            <span>NO LOGS</span>
          </div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wide text-zinc-700">
            02:14 AM — TOKYO &lt;&gt; HYDERABAD
          </p>
          <p className="mt-1.5 font-mono text-xs leading-snug text-zinc-900">
            &ldquo;wait you actually like that album too??&rdquo;
          </p>
          <div className="mt-2.5 flex items-center justify-between border-t border-dashed border-zinc-400/70 pt-1.5 font-mono text-[9px] text-zinc-500">
            <span>QTY: 2 STRANGERS</span>
            <span>$0.00</span>
          </div>
        </div>

        {/* 2. Masking-Tape Polaroid */}
        <div
          style={{ '--tw-rotate': '3deg' }}
          className="pointer-events-auto absolute left-9 top-[46%] w-56 rotate-[3deg] animate-float-slow border border-[#2A2A2E] bg-[#161618] p-2.5 pb-4 shadow-[0_14px_32px_rgba(0,0,0,0.6)] xl:left-16"
        >
          {/* Translucent beige masking-tape strip */}
          <div
            aria-hidden="true"
            className="absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2 border border-[#D6C7A9]/30 bg-[#E6D7B9]/55 shadow-sm"
          />
          <div className="mb-2.5 flex h-24 flex-col items-center justify-center border border-[#2A2A2E] bg-[#0D0D0F] px-3 text-center">
            <span className="text-xl">🌙</span>
            <p className="mt-1 font-mono text-[11px] font-medium text-[#F3EFE6]">
              late night frequency
            </p>
          </div>
          <p className="font-editorial text-base italic leading-none text-zinc-300">
            somewhere past midnight
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-zinc-500">
            35mm • unedited
          </p>
        </div>

        {/* 3. Hand-Drawn Doodle Note */}
        <div
          style={{ '--tw-rotate': '-5deg' }}
          className="pointer-events-auto absolute bottom-[12%] left-12 -rotate-[5deg] animate-float-slow border border-[#2A2A2E] bg-[#161618] px-4 py-3 shadow-[0_12px_28px_rgba(0,0,0,0.55)] xl:left-24"
        >
          <div className="relative inline-block px-2 py-0.5">
            <HandDrawnCircleSvg />
            <span className="font-mono text-xs font-semibold tracking-tight text-[#F3EFE6]">
              0 sign-ups • no small talk
            </span>
          </div>
          <HandDrawnSquiggleSvg />
        </div>

        {/* RIGHT COLUMN */}
        {/* 4. Matte Aux / Vinyl Index Card */}
        <div
          style={{ '--tw-rotate': '4deg' }}
          className="pointer-events-auto absolute right-6 top-[17%] w-64 rotate-[4deg] animate-float-slow border border-[#2A2A2E] bg-[#161618] p-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.6)] xl:right-12"
        >
          <div className="mb-2 flex items-center justify-between border-b border-[#2A2A2E] pb-1.5 font-mono text-[10px] text-zinc-400">
            <span>SIDE A • AUX SWAP</span>
            <span>03:41</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2A2A2E] bg-[#0D0D0F]">
              <Disc3 className="h-5 w-5 text-[#F3EFE6]" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">
                Nights — Frank Ocean
              </p>
              <p className="truncate font-mono text-[10px] text-zinc-400">
                &ldquo;pass the aux?&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* 5. Wireframe Hot-Take Scrap */}
        <div
          style={{ '--tw-rotate': '-3deg' }}
          className="pointer-events-auto absolute right-9 top-[45%] w-60 -rotate-[3deg] animate-float-slow border border-dashed border-[#3F3F46] bg-[#161618] p-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.6)] xl:right-16"
        >
          <span className="absolute -left-1 -top-1 h-2 w-2 border border-[#0D0D0F] bg-[#F3EFE6]" />
          <span className="absolute -right-1 -top-1 h-2 w-2 border border-[#0D0D0F] bg-[#F3EFE6]" />
          <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[#0D0D0F] bg-[#F3EFE6]" />
          <span className="absolute -bottom-1 -right-1 h-2 w-2 border border-[#0D0D0F] bg-[#F3EFE6]" />

          <span className="inline-block border border-[#2A2A2E] bg-[#1E1E21] px-1.5 py-0.5 font-mono text-[10px] text-[#F3EFE6]">
            [ hot take ]
          </span>
          <p className="mt-2 text-xs leading-relaxed text-zinc-200">
            &ldquo;defend your worst food opinion in 10 words&rdquo;
          </p>
        </div>

        {/* 6. Raw Stamped Pill Tags Card */}
        <div
          style={{ '--tw-rotate': '5deg' }}
          className="pointer-events-auto absolute bottom-[12%] right-8 w-64 rotate-[5deg] animate-float-slow border border-[#2A2A2E] bg-[#161618] p-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.6)] xl:right-14"
        >
          <p className="mb-2.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            stamped labels • tap to add
          </p>
          <div className="flex flex-wrap gap-1.5">
            {RAW_TAGS.map((tag) => {
              const selected = activeTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onPickTag?.(tag)}
                  className={`rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-transform duration-150 hover:-rotate-1 ${
                    selected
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
      </div>

      {/* Mobile / Tablet Tucked Scrapbook Strip (Never overlaps center console) */}
      <div className="relative z-10 mx-auto mt-2 w-full max-w-2xl px-4 lg:hidden">
        <div className="no-scrollbar flex items-center gap-3 overflow-x-auto py-3">
          {/* Receipt stub */}
          <div className="shrink-0 -rotate-2 bg-[#F3EFE6] px-3 py-2 text-[#18181B] shadow-md">
            <p className="font-mono text-[9px] font-semibold text-zinc-600">
              02:14 AM — TOKYO &lt;&gt; HYDERABAD
            </p>
            <p className="font-mono text-[11px]">
              &ldquo;wait you actually like that album too??&rdquo;
            </p>
          </div>

          {/* Masking-tape polaroid */}
          <div className="relative shrink-0 rotate-1 border border-[#2A2A2E] bg-[#161618] px-3 py-2 shadow-md">
            <div className="absolute -top-2 left-1/2 h-3.5 w-12 -translate-x-1/2 bg-[#E6D7B9]/55" />
            <p className="font-mono text-[11px] text-[#F3EFE6]">🌙 late night frequency</p>
            <p className="font-editorial text-xs italic text-zinc-400">35mm • unedited</p>
          </div>

          {/* Stamped labels */}
          <div className="flex shrink-0 items-center gap-1.5 border border-[#2A2A2E] bg-[#161618] px-3 py-2">
            {RAW_TAGS.map((tag) => {
              const selected = activeTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onPickTag?.(tag)}
                  className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] transition-transform hover:-rotate-1 ${
                    selected
                      ? 'border-[#F3EFE6] bg-[#F3EFE6] font-semibold text-[#0D0D0F]'
                      : 'border-[#2A2A2E] bg-[#1E1E21] text-zinc-300'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
