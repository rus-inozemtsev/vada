/** Languages of the website with the paths of their main pages. */
export const LOCALES = { en: "/", be: "/be", ru: "/ru" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;

/** Path of the bookmark manager. It does not depend on the language. */
export const APP_PATH = "/app";

/** Address parameter with the language of the page that opens the bookmark manager. */
export const LANGUAGE_PARAMETER = "lang";

/** Path of the page that sends the visitor to the sign-in. */
export const SIGN_IN_PATH = `${APP_PATH}/sign-in`;

/** Path of the page that opens the account. */
export const ACCOUNT_PATH = `${APP_PATH}/account`;

/** Path of the page without user data that opens without a connection. */
export const OFFLINE_PATH = `${APP_PATH}/offline`;

/** Returns true if the site has this language. */
export function isLocale(value: string | null | undefined): value is Locale {
  return typeof value === "string" && Object.hasOwn(LOCALES, value);
}

/** Builds the link to a page of the bookmark manager from a page in the given language. */
export function appLink(locale: Locale, path = APP_PATH): string {
  return `${path}?${LANGUAGE_PARAMETER}=${locale}`;
}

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
