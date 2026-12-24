/** Languages of the website with the paths of their main pages. */
export const LOCALES = { en: "/", be: "/be", ru: "/ru" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;

/** Path of the landing page without the language. */
export const ABOUT_PAGE = "/about";

/** Builds the path of a page in one language. */
export function localePath(locale: Locale, page = ""): string {
  return `${LOCALES[locale]}${page}`.replace("//", "/");
}

/** Builds the paths of a page in every language. */
export function localePaths(page = ""): Record<Locale, string> {
  return {
    en: localePath("en", page),
    be: localePath("be", page),
    ru: localePath("ru", page),
  };
}
