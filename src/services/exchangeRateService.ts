export interface ExchangeRateResponse {
  result: string;
  base_code: string;
  time_last_update_unix: number;
  time_last_update_utc: string;
  time_next_update_utc?: string;
  rates: Record<string, number>;
}

// In-memory cache for fast lookups
const memoryCache: Record<string, { data: ExchangeRateResponse; timestamp: number }> = {};
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes cache

export async function fetchExchangeRates(baseCurrency: string = 'USD'): Promise<ExchangeRateResponse> {
  const base = baseCurrency.toUpperCase();
  const now = Date.now();

  // Check in-memory cache
  if (memoryCache[base] && now - memoryCache[base].timestamp < CACHE_TTL_MS) {
    return memoryCache[base].data;
  }

  // Check localStorage cache
  try {
    const cachedItem = localStorage.getItem(`rates_${base}`);
    if (cachedItem) {
      const parsed = JSON.parse(cachedItem);
      if (now - parsed.timestamp < CACHE_TTL_MS) {
        memoryCache[base] = { data: parsed.data, timestamp: parsed.timestamp };
        return parsed.data;
      }
    }
  } catch (e) {
    console.warn('LocalStorage access error:', e);
  }

  // Endpoints to attempt (primary and fallback)
  const endpoints = [
    `https://open.er-api.com/v6/latest/${base}`,
    `https://api.exchangerate-api.com/v4/latest/${base}`
  ];

  let lastError: Error | null = null;

  for (const url of endpoints) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }
      const data = await response.json();
      
      // Normalize response format
      const normalizedData: ExchangeRateResponse = {
        result: data.result || 'success',
        base_code: data.base_code || data.base || base,
        time_last_update_unix: data.time_last_update_unix || Math.floor(Date.now() / 1000),
        time_last_update_utc: data.time_last_update_utc || (data.date ? new Date(data.date).toUTCString() : new Date().toUTCString()),
        rates: data.rates || {}
      };

      // Save to memory cache & localStorage
      memoryCache[base] = { data: normalizedData, timestamp: now };
      try {
        localStorage.setItem(`rates_${base}`, JSON.stringify({ data: normalizedData, timestamp: now }));
      } catch {
        // quota exceeded or private mode, safe to ignore
      }

      return normalizedData;
    } catch (err) {
      lastError = err as Error;
      console.warn(`Failed fetching from ${url}, trying next endpoint...`, err);
    }
  }

  // If both live fetches fail, attempt to use stale cache from localStorage
  try {
    const staleItem = localStorage.getItem(`rates_${base}`);
    if (staleItem) {
      const parsed = JSON.parse(staleItem);
      return parsed.data;
    }
  } catch {
    // ignore
  }

  throw lastError || new Error('Failed to fetch exchange rates from API');
}

export function formatDateTime(utcString: string | undefined): string {
  if (!utcString) return 'Just now';
  try {
    const date = new Date(utcString);
    if (isNaN(date.getTime())) return utcString;
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return utcString;
  }
}

export function formatRelativeTime(dateString: string | undefined): string {
  if (!dateString) return 'recently';
  try {
    const date = new Date(dateString);
    const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSeconds < 60) return 'just now';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  } catch {
    return 'recently';
  }
}
