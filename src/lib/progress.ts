// Per-roadmap learning progress, kept in localStorage under the same key the
// site has always used, so progress saved before survives.
import { useCallback, useMemo, useSyncExternalStore } from "react";

export type Status = "done" | "learning" | "skip";
export const STATUSES: readonly Status[] = ["done", "learning", "skip"];
export type Progress = Partial<Record<string, Status>>;

const PREFIX = "techjobs-roadmap:";
// Writes land here too, so progress lives for the page when storage is blocked (private mode).
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab changed progress: drop our copy and read storage again.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null) memory.clear();
    else if (event.key.startsWith(PREFIX)) memory.delete(event.key);
    else return;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function read(key: string): string {
  const cached = memory.get(key);
  if (cached !== undefined) return cached;
  try {
    return localStorage.getItem(key) ?? "{}";
  } catch {
    return "{}";
  }
}

function parse(raw: string): Progress {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const out: Progress = {};
    for (const [id, status] of Object.entries(value)) {
      if (STATUSES.includes(status as Status)) out[id] = status as Status;
    }
    return out;
  } catch {
    return {};
  }
}

/** Progress for one roadmap; empty on the server and in the first client render. */
export function useProgress(slug: string): [Progress, (next: Progress) => void] {
  const key = PREFIX + slug;
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => "{}",
  );
  const progress = useMemo(() => parse(raw), [raw]);
  const write = useCallback(
    (next: Progress) => {
      const value = JSON.stringify(next);
      memory.set(key, value);
      try {
        localStorage.setItem(key, value);
      } catch {
        /* private mode: progress lives for this page only */
      }
      emit();
    },
    [key],
  );
  return [progress, write];
}

export function doneCount(progress: Progress): number {
  return Object.values(progress).filter((v) => v === "done").length;
}
