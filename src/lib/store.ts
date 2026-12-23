// Strings kept in localStorage and read through useSyncExternalStore: every component
// showing a value follows a change made by another one, or in another tab.

// Writes land here too, so values live for the page when storage is blocked (private mode).
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

export function subscribeStored(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab wrote: drop our copy and read storage again.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null) memory.clear();
    else memory.delete(event.key);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function readStored(key: string): string | null {
  const cached = memory.get(key);
  if (cached !== undefined) return cached;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string): void {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the value lives for this page only */
  }
  for (const listener of listeners) listener();
}
