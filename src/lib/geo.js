/**
 * Zero-cost automatic country detection:
 * 1. Tries Cloudflare Pages Function `/api/geo` first (production edge header).
 * 2. Falls back to `https://api.country.is/` (works locally in Vite dev and non-CF hosts).
 * 3. Safely defaults to UN / Mystery Location if both are blocked.
 */

const COUNTRY_NAMES = {
  US: 'United States',
  GB: 'United Kingdom',
  IN: 'India',
  JP: 'Japan',
  CA: 'Canada',
  AU: 'Australia',
  DE: 'Germany',
  FR: 'France',
  KR: 'South Korea',
  BR: 'Brazil',
  SG: 'Singapore',
  PH: 'Philippines',
  ID: 'Indonesia',
  MX: 'Mexico',
  ES: 'Spain',
  IT: 'Italy',
  NL: 'Netherlands',
  SE: 'Sweden',
  NO: 'Norway',
  PL: 'Poland',
  TR: 'Turkey',
  AE: 'UAE',
  SA: 'Saudi Arabia',
  ZA: 'South Africa',
  NG: 'Nigeria',
  AR: 'Argentina',
  CO: 'Colombia',
  TH: 'Thailand',
  VN: 'Vietnam',
  MY: 'Malaysia',
  NZ: 'New Zealand',
  IE: 'Ireland',
  PK: 'Pakistan',
  BD: 'Bangladesh',
  EG: 'Egypt',
  UN: 'Unknown',
};

export function countryCodeToFlag(code) {
  if (!code || typeof code !== 'string' || code.length !== 2 || code.toUpperCase() === 'UN') {
    return '🌐';
  }
  const upper = code.toUpperCase();
  const codePoints = [...upper].map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export function getCountryName(code) {
  if (!code || code.toUpperCase() === 'UN') return 'Global';
  const upper = code.toUpperCase();
  if (COUNTRY_NAMES[upper]) return COUNTRY_NAMES[upper];
  try {
    const displayNames = new Intl.DisplayNames(['en'], { type: 'region' });
    return displayNames.of(upper) || upper;
  } catch {
    return upper;
  }
}

async function fetchJsonWithTimeout(url, timeoutMs = 2600) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function detectUserCountry() {
  // 1. Try Cloudflare Pages Function
  try {
    const cfData = await fetchJsonWithTimeout('/api/geo', 1800);
    const code = (cfData?.country || '').toUpperCase();
    if (code && code !== 'UN' && code !== 'XX' && code.length === 2) {
      return {
        countryCode: code,
        countryName: getCountryName(code),
        flag: countryCodeToFlag(code),
        source: 'cloudflare',
      };
    }
  } catch {
    // Expected in local Vite dev where /api/geo isn't served by Wrangler
  }

  // 2. Fallback to api.country.is
  try {
    const ipData = await fetchJsonWithTimeout('https://api.country.is/', 3500);
    const code = (ipData?.country || '').toUpperCase();
    if (code && code.length === 2) {
      return {
        countryCode: code,
        countryName: getCountryName(code),
        flag: countryCodeToFlag(code),
        source: 'api.country.is',
      };
    }
  } catch {
    // Network blocked or offline
  }

  // 3. Safe fallback
  return {
    countryCode: 'UN',
    countryName: 'Earth',
    flag: '🌐',
    source: 'fallback',
  };
}
