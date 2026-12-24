/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { SECTIONS_PANEL } from "@/lib/element-ids";
import { useSyncExternalStore } from "react";
import {
  currentSection,
  subscribeToSection,
  writeSection,
} from "@/lib/location";
import { changeError, searchText } from "@/lib/state";
import type { Contents, Folder, Section } from "@/lib/types";

/**
 * Opens a section without a request to the server.
 *
 * - remembers the section
 * - clears the search and the message about an error
 * - closes the panel with the sections
 */
export function openSection(section: Section): void {
  writeSection(section);
  searchText.set("");
  changeError.set(null);
  document.getElementById(SECTIONS_PANEL)?.hidePopover();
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
    subscribeToSection,
    currentSection,
    () => initial,
  );
  return section === "none" || findFolder(contents, section) ? section : "all";
}
