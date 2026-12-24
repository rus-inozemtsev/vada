/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useSyncExternalStore } from "react";
import {
  DEFAULT_THEME,
  LIGHT_SCHEME,
  type Theme,
  THEME_COLORS,
  THEME_KEY,
  THEMES,
} from "@/lib/theme";

/** Callbacks that run after the user chooses a theme. */
const listeners = new Set<() => void>();

/** Returns the stored theme, or the default one if there is no theme or the storage is not available. */
export function getTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return THEMES.find((theme) => theme === stored) ?? DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

/** Applies the colors of the theme to the document and to the browser interface around it. */
function applyTheme(): void {
  const theme = getTheme();
  const isLight =
    theme === "light" ||
    (theme === "system" && matchMedia(LIGHT_SCHEME).matches);
  document.documentElement.dataset.theme = isLight ? "app-light" : "app-dark";
  document
    .querySelector("meta[name=theme-color]")
    ?.setAttribute("content", THEME_COLORS[isLight ? "light" : "dark"]);
}

/** Applies the stored theme and tells the listeners about it. */
function showChoice(): void {
  applyTheme();
  for (const listener of listeners) {
    listener();
  }
}

/** Saves the theme and applies it. */
export function setTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.error("Failed to save the theme:", error);
  }
  showChoice();
}

/** Calls the listener after every choice of a theme and returns a function that stops it. */
export function subscribeToTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Returns the chosen theme and renders the component again when it changes. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribeToTheme, getTheme, () => DEFAULT_THEME);
}

/**
 * Keeps the colors of the document in line with the theme.
 *
 * - applies the stored theme
 * - applies it again when the color scheme of the system or the choice in another tab changes
 * - returns a function that stops the watch
 */
export function watchTheme(): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  applyTheme();
  matchMedia(LIGHT_SCHEME).addEventListener("change", applyTheme, { signal });
  window.addEventListener("storage", showChoice, { signal });
  return () => controller.abort();
}
