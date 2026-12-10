import React, { useState } from 'react';
import { X, Download, Copy, Check } from 'lucide-react';

function wrapCanvasText(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';

  words.forEach((word) => {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  });
  if (current) lines.push(current);
  return lines;
}

export default function ScreenshotModal({
  isOpen,
  onClose,
  messages = [],
  myLabel,
  peerLabel,
  moodLabel,
}) {
  const [copied, setCopied] = useState(false);
  const snippetMessages = messages.filter((m) => m.kind !== 'duel').slice(-6);
  const shareWatermark = 'chat on offrecord.pages.dev';

  if (!isOpen) return null;

  const renderPosterCanvas = () => {
    const width = 900;
    const lineHeight = 32;
    const bubblePaddingY = 18;
    const cardPaddingX = 56;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = '500 22px Inter, system-ui, sans-serif';

    const measured = snippetMessages.map((msg) => {
      const lines = wrapCanvasText(ctx, msg.text, 560);
      const height = lines.length * lineHeight + bubblePaddingY * 2;
      return { ...msg, lines, height };
    });

    const bodyHeight = measured.reduce((acc, m) => acc + m.height + 18, 0);
    const totalHeight = Math.max(520, 220 + bodyHeight + 90);
    canvas.width = width;
    canvas.height = totalHeight;

    // Flat matte charcoal background
    ctx.fillStyle = '#0D0D0F';
    ctx.fillRect(0, 0, width, totalHeight);

    // Outer card frame
    ctx.fillStyle = '#161618';
    ctx.strokeStyle = '#2A2A2E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(32, 32, width - 64, totalHeight - 64, 20);
    ctx.fill();
    ctx.stroke();

    // Header
    ctx.fillStyle = '#F4F4F5';
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    ctx.fillText(`offrecord • ${moodLabel}`, cardPaddingX, 92);

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(`${myLabel}  ×  ${peerLabel}`, cardPaddingX, 126);

    // Messages
    let y = 172;
    measured.forEach((msg) => {
      const isMe = msg.from === 'me';
      const maxLineW = Math.max(...msg.lines.map((l) => ctx.measureText(l).width), 80);
      const bubbleW = Math.min(620, maxLineW + 44);
      const bubbleX = isMe ? width - cardPaddingX - bubbleW : cardPaddingX;

      ctx.fillStyle = isMe ? '#F3EFE6' : '#1E1E21';
      ctx.strokeStyle = isMe ? '#F3EFE6' : '#2A2A2E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bubbleX, y, bubbleW, msg.height, 16);
      ctx.fill();
      if (!isMe) ctx.stroke();

      ctx.fillStyle = isMe ? '#0D0D0F' : '#F4F4F5';
      ctx.font = '500 22px Inter, system-ui, sans-serif';
      msg.lines.forEach((line, i) => {
        ctx.fillText(line, bubbleX + 22, y + bubblePaddingY + 24 + i * lineHeight);
      });

      y += msg.height + 18;
    });

    // Watermark footer
    ctx.fillStyle = '#71717A';
    ctx.font = '500 17px "JetBrains Mono", monospace';
    ctx.fillText(shareWatermark, cardPaddingX, totalHeight - 58);

    return canvas;
  };

  const handleDownload = () => {
    const canvas = renderPosterCanvas();
    const link = document.createElement('a');
    link.download = `offrecord-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopyImage = async () => {
    try {
      const canvas = renderPosterCanvas();
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      if (blob && navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
        return;
      }
    } catch {
      // Fallback to download
    }
    handleDownload();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="animate-pop-in relative w-full max-w-lg rounded-2xl border border-[#2A2A2E] bg-[#161618] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">
            save snippet
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 transition hover:bg-[#1E1E21] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Matte Editorial Frame */}
        <div className="rounded-xl border border-[#2A2A2E] bg-[#0D0D0F] p-4">
          <div className="mb-3 flex items-center justify-between border-b border-[#2A2A2E] pb-2.5">
            <div>
              <p className="text-xs font-semibold text-white">
                offrecord • {moodLabel}
              </p>
              <p className="font-mono text-[10px] text-zinc-400">
                {myLabel} × {peerLabel}
              </p>
            </div>
            <span className="rounded-sm border border-[#2A2A2E] bg-[#161618] px-2 py-0.5 font-mono text-[9px] text-zinc-400">
              clip
            </span>
          </div>

          <div className="space-y-2">
            {snippetMessages.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500">
                send a few messages first so there is something to screenshot.
              </p>
            ) : (
              snippetMessages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-xl px-3.5 py-2 text-xs leading-relaxed ${
                      m.from === 'me'
                        ? 'bg-[#F3EFE6] font-medium text-[#0D0D0F]'
                        : 'border border-[#2A2A2E] bg-[#1E1E21] text-zinc-100'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#2A2A2E] pt-2.5 font-mono text-[10px] text-zinc-500">
            <span>{shareWatermark}</span>
            <span>zero logs</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={snippetMessages.length === 0}
            onClick={handleCopyImage}
            className="flex items-center justify-center gap-1.5 rounded-full border border-[#2A2A2E] bg-[#1E1E21] py-2.5 text-xs font-medium text-white transition hover:border-zinc-500 disabled:opacity-40"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'copied!' : 'copy image'}
          </button>
          <button
            type="button"
            disabled={snippetMessages.length === 0}
            onClick={handleDownload}
            className="flex items-center justify-center gap-1.5 rounded-full bg-[#F3EFE6] py-2.5 text-xs font-semibold text-[#0D0D0F] transition hover:bg-white disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            download png
          </button>
        </div>
      </div>
    </div>
  );
}
