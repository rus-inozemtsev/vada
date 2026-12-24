/**
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */

/** Color themes of the bookmark manager. */
export const THEMES = ["dark", "light", "system"] as const;

/** Color theme of the bookmark manager. */
export type Theme = (typeof THEMES)[number];

/** Theme that is used until the user chooses another one. */
export const DEFAULT_THEME: Theme = "dark";

/** Key of the local storage record with the theme. */
export const THEME_KEY = "theme";

/** Media query of the light color scheme of the system. */
export const LIGHT_SCHEME = "(prefers-color-scheme: light)";

/** Colors of the browser interface around the bookmark manager in each theme. */
export const THEME_COLORS = {
  dark: "oklch(14.5% 0 0)" /* neutral-950 */,
  light: "oklch(98% 0.016 73.684)" /* orange-50 */,
};

/** Inline script that applies the stored theme before the first paint. */
export const THEME_SCRIPT = `(() => {
  try {
    const theme = localStorage.getItem("${THEME_KEY}");
    if (theme === "light" || (theme === "system" && matchMedia("${LIGHT_SCHEME}").matches)) {
      document.documentElement.dataset.theme = "app-light";
    }
  } catch {}
})();`;
