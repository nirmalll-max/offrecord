import React, { useEffect, useRef } from 'react';
import { ADS_CONFIG } from '../config/ads';

export default function AdUnit({ size = '320x50', className = '' }) {
  const containerRef = useRef(null);
  const isRect = size === '300x250';
  const rawHtml = isRect ? ADS_CONFIG.banner300x250 : ADS_CONFIG.banner320x50;
  const hasScript = Boolean(ADS_CONFIG.enabled && rawHtml && rawHtml.trim().length > 0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !hasScript) return;

    el.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.innerHTML = rawHtml;

    const scripts = Array.from(wrapper.querySelectorAll('script'));
    scripts.forEach((oldScript) => {
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      if (oldScript.textContent) {
        newScript.textContent = oldScript.textContent;
      }
      oldScript.parentNode.replaceChild(newScript, oldScript);
    });

    while (wrapper.firstChild) {
      el.appendChild(wrapper.firstChild);
    }

    return () => {
      if (el) el.innerHTML = '';
    };
  }, [hasScript, rawHtml]);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden rounded-lg border border-[#2A2A2E] bg-[#161618] ${
          isRect ? 'h-[250px] w-[300px]' : 'h-[50px] w-[320px]'
        }`}
      >
        <span className="pointer-events-none absolute right-1.5 top-1 z-10 rounded-sm bg-[#0D0D0F] px-1 py-0.5 font-mono text-[8px] uppercase tracking-widest text-zinc-500">
          SPONSORED
        </span>

        {hasScript ? (
          <div
            ref={containerRef}
            className="flex h-full w-full items-center justify-center overflow-hidden"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-3 text-center">
            {isRect ? (
              <>
                <div className="mb-1.5 rounded-sm border border-[#2A2A2E] bg-[#1E1E21] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                  300 × 250 ad slot
                </div>
                <p className="max-w-[220px] text-[11px] leading-relaxed text-zinc-500">
                  paste your 300x250 tag in <code className="text-zinc-300">src/config/ads.js</code>
                </p>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="rounded-sm border border-[#2A2A2E] bg-[#1E1E21] px-1.5 py-0.5 font-mono text-[9px] text-zinc-400">
                  320×50
                </span>
                <span className="text-[11px] text-zinc-500">
                  ad slot ready in <code className="text-zinc-300">ads.js</code>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
