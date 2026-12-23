/**
 * @see https://nextjs.org/docs/app/guides/environment-variables
 */
import { type Locale, localePath } from "@/lib/locales";

/**
 * Reads an address from the environment.
 *
 * - looks up the variable on every call
 * - throws an error if the variable is not set
 * - returns the parsed address
 */
function readUrl(name: string): URL {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set`);
  }
  return new URL(value);
}

/** Builds the address of a Vada API endpoint. */
export function apiUrl(path: string): URL {
  return new URL(path, readUrl("VADA_API_URL"));
}

/** Returns the public address of the website. */
export function publicUrl(): URL {
  return readUrl("PUBLIC_URL");
}

/** Returns the public address of the account page in one language. */
export function accountUrl(locale: Locale): string {
  return new URL(localePath(locale), readUrl("AUTH_URL")).href;
}

/**
 * Builds the address of a page of the auth service.
 *
 * - takes the path of the page in the given language
 * - adds the main page of the website in this language to open after sign-in
 */
export function authPageUrl(page: string, locale: Locale): string {
  const url = new URL(localePath(locale, page), readUrl("AUTH_URL"));
  url.searchParams.set(
    "redirect",
    new URL(localePath(locale), publicUrl()).href,
  );
  return url.href;
}
