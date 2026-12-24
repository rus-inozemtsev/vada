/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl#locales_argument
 */
import type { Locale } from "@/lib/locales";

/** Language with the same format of dates for browsers that do not know the language of the page. */
const SIMILAR_LOCALE: Locale = "ru";

/**
 * Returns the languages for the format of a date.
 *
 * - takes the language of the page
 * - adds the similar language for Belarusian
 */
export function dateLocales(locale: Locale): Locale[] {
  return locale === "be" ? [locale, SIMILAR_LOCALE] : [locale];
}
