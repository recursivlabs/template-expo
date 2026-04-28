/**
 * In-memory cache with stale-while-revalidate semantics.
 *
 * - 30-second freshness window (isFresh returns true)
 * - On web: persists to localStorage with a 10-minute TTL
 * - Debounced persistence (1s) to avoid thrashing storage
 *
 * Usage:
 *   import { getCached, setCache, isFresh, invalidate } from '../lib/cache';
 *
 *   const data = getCached('posts');
 *   if (!isFresh('posts')) {
 *     const fresh = await fetchPosts();
 *     setCache('posts', fresh);
 *   }
 */
import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const FRESHNESS_MS = 30_000; // 30 seconds
const PERSIST_TTL_MS = 10 * 60_000; // 10 minutes
const DEBOUNCE_MS = 1_000; // 1 second
const STORAGE_PREFIX = 'cache:';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CacheEntry {
  data: any;
  timestamp: number;
}

// ---------------------------------------------------------------------------
// In-memory store
// ---------------------------------------------------------------------------

const store = new Map<string, CacheEntry>();

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Get cached data for a key. Returns null if not in cache. */
export function getCached(key: string): any | null {
  // Check in-memory first
  const entry = store.get(key);
  if (entry) return entry.data;

  // Fall back to localStorage on web
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      if (!raw) return null;
      const parsed: CacheEntry = JSON.parse(raw);
      // Check localStorage TTL
      if (Date.now() - parsed.timestamp > PERSIST_TTL_MS) {
        localStorage.removeItem(STORAGE_PREFIX + key);
        return null;
      }
      // Hydrate in-memory store
      store.set(key, parsed);
      return parsed.data;
    } catch {
      return null;
    }
  }

  return null;
}

/** Check if the cached data for a key is still fresh (within 30s). */
export function isFresh(key: string): boolean {
  const entry = store.get(key);
  if (!entry) return false;
  return Date.now() - entry.timestamp < FRESHNESS_MS;
}

/** Store data in cache and schedule a debounced persist to localStorage. */
export function setCache(key: string, data: any): void {
  const entry: CacheEntry = { data, timestamp: Date.now() };
  store.set(key, entry);
  schedulePersist(key, entry);
}

/** Invalidate a single cache key. */
export function invalidate(key: string): void {
  store.delete(key);
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_PREFIX + key);
    } catch {}
  }
}

/** Invalidate all cache keys that start with the given prefix. */
export function invalidatePrefix(prefix: string): void {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX + prefix)) {
          toRemove.push(k);
        }
      }
      toRemove.forEach((k) => localStorage.removeItem(k));
    } catch {}
  }
}

// ---------------------------------------------------------------------------
// Debounced localStorage persistence (web only)
// ---------------------------------------------------------------------------

const pendingPersists = new Map<string, ReturnType<typeof setTimeout>>();

function schedulePersist(key: string, entry: CacheEntry): void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;

  const existing = pendingPersists.get(key);
  if (existing) clearTimeout(existing);

  const timer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
    } catch {}
    pendingPersists.delete(key);
  }, DEBOUNCE_MS);

  pendingPersists.set(key, timer);
}
