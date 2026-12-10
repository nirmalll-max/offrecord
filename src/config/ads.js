/**
 * Centralized Ad Monetization Configuration
 * Compatible with Adsterra, Monetag, Google AdSense, or custom HTML/JS ad tags.
 *
 * Launch Guide:
 * 1. Paste your 320x50 and 300x250 banner HTML/script snippets below.
 * 2. Paste your Vignette / Interstitial / Social Bar script in VIGNETTE_SCRIPT.
 * 3. Update public/ads.txt with your publisher verification line.
 */

export const ADS_CONFIG = {
  // Set to true once you paste live ad tags below (keeps clean dark preview while empty)
  enabled: true,

  // 320x50 Mobile & Landing Banner HTML/JS snippet
  banner320x50: '',

  // 300x250 Medium Rectangle Banner HTML/JS snippet (Waiting Radar, Disconnected Card, Country Unlock Modal)
  banner300x250: '',

  // Optional Vignette / In-Page Push / Interstitial trigger every Nth skip
  vignetteTriggerCount: 5,

  // Country filter unlock duration (60 minutes in ms) and ad countdown seconds
  countryUnlockDurationMs: 60 * 60 * 1000,
  countryUnlockCountdownSeconds: 10,

  // Optional raw JS/HTML snippet or callback URL for vignette ads
  vignetteHtml: '',
};

/**
 * Triggered automatically every 5th skip in ChatRoom.
 * Replace or extend this function with your Adsterra / Monetag vignette or popunder trigger.
 */
export function triggerVignetteAd(skipCount) {
  if (typeof window === 'undefined') return false;

  // Custom global hook if an ad network script exposes one (e.g., Monetag / Adsterra)
  if (typeof window.__OFFRECORD_VIGNETTE__ === 'function') {
    window.__OFFRECORD_VIGNETTE__(skipCount);
    return true;
  }

  // Inject optional vignette script snippet once per trigger
  if (ADS_CONFIG.vignetteHtml && ADS_CONFIG.vignetteHtml.trim().length > 0) {
    const container = document.createElement('div');
    container.setAttribute('data-ad-vignette', String(skipCount));
    container.innerHTML = ADS_CONFIG.vignetteHtml;
    const scripts = container.querySelectorAll('script');
    scripts.forEach((oldScript) => {
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach((attr) =>
        newScript.setAttribute(attr.name, attr.value)
      );
      newScript.text = oldScript.text;
      document.body.appendChild(newScript);
    });
    return true;
  }

  return false;
}
