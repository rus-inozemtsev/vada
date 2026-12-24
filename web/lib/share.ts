/**
 * @see https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/share_target
 */
import type { Draft } from "@/lib/state";

/** Address parameter that opens the form of a new bookmark. */
export const CREATE_PARAMETER = "create";

/** Address parameters with a page that another app shares. */
export const SHARE_PARAMETERS = {
  title: "title",
  text: "text",
  url: "url",
} as const;

/** Address of a page inside a text. */
const URL_PATTERN = /https?:\/\/\S+/;

/**
 * Reads a new bookmark from the address of the page.
 *
 * - returns null if the address does not ask for a new bookmark
 * - takes the shared address from its parameter or from the text
 * - uses the text as the title if there is no other title
 */
export function readDraft(search: string): Draft | null {
  const params = new URLSearchParams(search);
  const read = (name: string) => params.get(name)?.trim() ?? "";
  const text = read(SHARE_PARAMETERS.text);
  const url = read(SHARE_PARAMETERS.url) || text.match(URL_PATTERN)?.[0] || "";
  const title =
    read(SHARE_PARAMETERS.title) || text.replace(URL_PATTERN, "").trim();
  return url || title || params.has(CREATE_PARAMETER) ? { url, title } : null;
}
