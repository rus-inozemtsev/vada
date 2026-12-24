/**
 * @see https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { SECTIONS_PANEL } from "@/lib/element-ids";
import { useSyncExternalStore } from "react";
import { APP_PATH } from "@/lib/locales";
import { changeError, searchText } from "@/lib/state";
import type { Contents, Folder, Section } from "@/lib/types";

/** Name of the event after the page opens a section. */
const SECTION_EVENT = "section";

/** Returns the section of an address. */
export function readSection(path: string): Section {
  return path.slice(APP_PATH.length + 1).split("/")[0] || "all";
}

/** Returns the section that is open now. */
export function currentSection(): Section {
  return readSection(window.location.pathname);
}

/** Calls the listener when another section opens. */
function subscribe(listener: () => void): () => void {
  window.addEventListener("popstate", listener);
  window.addEventListener(SECTION_EVENT, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(SECTION_EVENT, listener);
  };
}

/**
 * Opens a section without a request to the server.
 *
 * - writes the address of the section to the history
 * - clears the search and the message about an error
 * - closes the panel with the sections
 */
export function openSection(section: Section): void {
  if (section !== currentSection()) {
    const path = section === "all" ? APP_PATH : `${APP_PATH}/${section}`;
    window.history.pushState(null, "", path);
  }
  searchText.set("");
  changeError.set(null);
  document.getElementById(SECTIONS_PANEL)?.hidePopover();
  window.dispatchEvent(new Event(SECTION_EVENT));
}

/** Finds the folder of a section. */
export function findFolder(
  contents: Contents | null,
  section: Section,
): Folder | undefined {
  return contents?.folders.find(({ id }) => id === section);
}

/** Returns the open section, or all bookmarks if its folder does not exist. */
export function useSection(
  initial: Section,
  contents: Contents | null,
): Section {
  const section = useSyncExternalStore(
    subscribe,
    currentSection,
    () => initial,
  );
  return section === "none" || findFolder(contents, section) ? section : "all";
}
