import { type Locale, localePath } from "@/lib/locales";

/** Address of the site with the documentation of all products. */
const DOCS_ORIGIN = "https://plotno.by";

/** Builds the address of the documentation in one language. */
export function docsUrl(locale: Locale): string {
  return DOCS_ORIGIN + localePath(locale, "/docs/vada");
}
