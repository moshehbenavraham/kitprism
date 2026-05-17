import { useCallback, useEffect, useState } from "react";

/**
 * Hand-rolled theme hook (no next-themes dependency, SSR-safe for TanStack Start).
 *
 * Theme states:
 *   - "system": follow OS prefers-color-scheme (default for fresh visits)
 *   - "light":  force light
 *   - "dark":   force dark
 *
 * Persistence: `localStorage("stackwise-theme")`.
 * The inline anti-FOUC bootstrap in `__root.tsx` applies the resolved class
 * before paint so React hydration sees the same theme.
 */
export type ThemeName = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "stackwise-theme";

function readStoredTheme(): ThemeName {
  if (typeof window === "undefined") return "system";
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === "light" || v === "dark" || v === "system") return v;
  } catch {
    // localStorage may be unavailable (privacy mode, server, etc.)
  }
  return "system";
}

function resolveSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function resolveTheme(theme: ThemeName): ResolvedTheme {
  return theme === "system" ? resolveSystemTheme() : theme;
}

/** Apply theme to <html> — single source of truth for both the hook and the bootstrap script. */
function applyTheme(resolved: ResolvedTheme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (resolved === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  // Native form controls / scrollbars track this CSS property — keep it in sync.
  root.style.colorScheme = resolved;
}

export function useTheme() {
  // Start with "system" on first paint so SSR markup is stable; the bootstrap
  // script will have already set the correct `.dark` class on documentElement,
  // and the effect below reconciles state from localStorage.
  const [theme, setThemeState] = useState<ThemeName>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolveSystemTheme());

  // Read persisted preference on mount.
  useEffect(() => {
    const stored = readStoredTheme();
    setThemeState(stored);
    setResolvedTheme(resolveTheme(stored));
  }, []);

  // Apply class whenever theme changes.
  useEffect(() => {
    const resolved = resolveTheme(theme);
    setResolvedTheme(resolved);
    applyTheme(resolved);
  }, [theme]);

  // When in "system" mode, follow OS changes live.
  useEffect(() => {
    if (theme !== "system" || typeof window === "undefined") return;
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const handle = () => {
      const resolved: ResolvedTheme = mq.matches ? "dark" : "light";
      setResolvedTheme(resolved);
      applyTheme(resolved);
    };
    mq.addEventListener?.("change", handle);
    return () => mq.removeEventListener?.("change", handle);
  }, [theme]);

  const setTheme = useCallback((next: ThemeName) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore quota / privacy-mode errors.
    }
  }, []);

  return { theme, resolvedTheme, setTheme };
}
