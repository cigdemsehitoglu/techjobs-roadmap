// Light or dark: the visitor's choice, else the system setting.
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { readStored, subscribeStored, writeStored } from "@/lib/store";
import { THEME_KEY } from "@/lib/theme-script";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribe(listener: () => void): () => void {
  const system = window.matchMedia(DARK_QUERY);
  const unsubscribe = subscribeStored(listener);
  system.addEventListener("change", listener);
  return () => {
    unsubscribe();
    system.removeEventListener("change", listener);
  };
}

function isDark(): boolean {
  const stored = readStored(THEME_KEY);
  return stored === "dark" || (stored !== "light" && window.matchMedia(DARK_QUERY).matches);
}

/** Whether the page is dark (null until the browser has answered), and a switch. */
export function useDarkTheme(): [boolean | null, () => void] {
  const dark = useSyncExternalStore<boolean | null>(subscribe, isDark, () => null);
  useEffect(() => {
    if (dark !== null) document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  const toggle = useCallback(() => writeStored(THEME_KEY, isDark() ? "light" : "dark"), []);
  return [dark, toggle];
}
