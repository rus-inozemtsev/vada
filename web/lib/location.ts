/**
 * @see https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api
 */
import { APP_PATH } from "@/lib/locales";
import type { Section } from "@/lib/types";

/** Name of the event after the page opens a section. */
const SECTION_EVENT = "section";

/** Returns the section in the address of the page. */
export function currentSection(): Section {
  const path = window.location.pathname;
  return path.slice(APP_PATH.length + 1).split("/")[0] || "all";
}

/** Writes the address of a section to the history and tells the listeners about it. */
export function writeSection(section: Section): void {
  if (section !== currentSection()) {
    const path = section === "all" ? APP_PATH : `${APP_PATH}/${section}`;
    window.history.pushState(null, "", path);
  }
  window.dispatchEvent(new Event(SECTION_EVENT));
}

/** Calls the listener when another section opens. */
export function subscribeToSection(listener: () => void): () => void {
  window.addEventListener("popstate", listener);
  window.addEventListener(SECTION_EVENT, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(SECTION_EVENT, listener);
  };
}
