// The open topic lives in the URL hash (#kafka), so a topic can be linked to.
// replaceState keeps opening topics out of the back-button history.
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
}

function read(): string {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return "";
  }
}

export function setHash(id: string | null): void {
  const { pathname, search } = window.location;
  window.history.replaceState(null, "", id ? `${pathname}${search}#${encodeURIComponent(id)}` : `${pathname}${search}`);
  for (const listener of listeners) listener();
}

/** The current hash without "#"; empty on the server and in the first client render. */
export function useHash(): string {
  return useSyncExternalStore(subscribe, read, () => "");
}
