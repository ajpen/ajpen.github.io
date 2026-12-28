const memoryStore = new Map<string, unknown>();

const HIGH_SCORE_KEY = 'lfr_high_score';
const MUTED_KEY = 'lfr_muted';

function getLocalFallback<T>(key: string, defaultValue: T): T {
  if (memoryStore.has(key)) {
    return memoryStore.get(key) as T;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as T;
      memoryStore.set(key, parsed);
      return parsed;
    }
  } catch {
    // Sandboxed iframe: ignore SecurityError
  }
  return defaultValue;
}

function setLocalFallback<T>(key: string, value: T): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sandboxed iframe: ignore SecurityError
  }
}

export async function loadBestScore(): Promise<number> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const val = await Promise.race([
        storage.get<number>(HIGH_SCORE_KEY, 0),
        new Promise<number>((resolve) => setTimeout(() => resolve(0), 600)),
      ]);
      return typeof val === 'number' && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
    } catch {
      return 0;
    }
  }
  const local = getLocalFallback<number>(HIGH_SCORE_KEY, 0);
  return typeof local === 'number' && Number.isFinite(local) && local > 0 ? Math.floor(local) : 0;
}

export function saveBestScore(score: number): void {
  const clean = Number.isFinite(score) && score > 0 ? Math.floor(score) : 0;
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(HIGH_SCORE_KEY, clean).catch(() => {});
  } else {
    setLocalFallback(HIGH_SCORE_KEY, clean);
  }
}

export async function loadMutedSetting(): Promise<boolean> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const val = await Promise.race([
        storage.get<boolean>(MUTED_KEY, false),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 600)),
      ]);
      return Boolean(val);
    } catch {
      return false;
    }
  }
  return Boolean(getLocalFallback<boolean>(MUTED_KEY, false));
}

export function saveMutedSetting(muted: boolean): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(MUTED_KEY, muted).catch(() => {});
  } else {
    setLocalFallback(MUTED_KEY, muted);
  }
}

export function registerAutoSave(getSnapshot: () => { highScore: number; muted: boolean }): () => void {
  const storage = window.pillowfort?.storage;
  if (!storage?.onAutoSave) {
    return () => {};
  }
  return storage.onAutoSave(
    () => {
      const snap = getSnapshot();
      return {
        [HIGH_SCORE_KEY]: Math.max(0, Math.floor(snap.highScore)),
        [MUTED_KEY]: Boolean(snap.muted),
      };
    },
    { intervalMs: 15000 }
  );
}
