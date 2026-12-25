"use client";

import { runAction, runChange } from "@/lib/actions";
import { focusedBookmark, focusedSection, focusSections } from "@/lib/focus";
import { library } from "@/lib/library";
import { removeBookmark, removeFolder, undoRemoval } from "@/lib/removal";
import { SECTIONS_PANEL } from "@/lib/element-ids";
import { openSidebar } from "@/lib/sidebar";
import { openForm, searchText } from "@/lib/state";
import type { Bookmark, Folder } from "@/lib/types";
import { type Commands, useShortcuts } from "@/lib/use-shortcuts";

/** Runs an action with the bookmark or the folder that has the focus. */
function withFocused(
  onBookmark: (bookmark: Bookmark) => void,
  onFolder: (folder: Folder) => void,
): void {
  const data = library.get();
  const bookmark = data?.bookmarks.find(({ id }) => id === focusedBookmark());
  const folder = data?.folders.find(({ id }) => id === focusedSection());
  if (bookmark) {
    onBookmark(bookmark);
  } else if (folder) {
    onFolder(folder);
  }
}

/** Properties of the keys. */
interface KeyboardProps {
  /** Actions of the app for the main modifier. */
  commands?: Commands;
  /** Actions of the app for the main modifier with Shift. */
  shiftCommands?: Commands;
  /** Runs when the search is already empty. */
  onEscape?: () => void;
}

/** Handles the keys of the bookmark manager. */
export function Keyboard({ onEscape, ...commands }: KeyboardProps) {
  useShortcuts({
    ...commands,
    onAddBookmark: () => runAction("addBookmark"),
    onAddFolder: () => runAction("addFolder"),
    onEdit: () =>
      withFocused(
        (bookmark) => openForm.set({ kind: "bookmark", bookmark }),
        (folder) => openForm.set({ kind: "folder", folder }),
      ),
    onRemove: () =>
      withFocused(
        (bookmark) => void runChange(() => removeBookmark(bookmark)),
        (folder) => void runChange(() => removeFolder(folder)),
      ),
    onUndo: () => void runChange(undoRemoval),
    onSearch: () => runAction("search"),
    onToggleSidebar: () => runAction("toggleSidebar"),
    onShowSections: () => {
      openSidebar();
      if (!focusSections()) {
        document.getElementById(SECTIONS_PANEL)?.showPopover();
      }
      focusSections();
    },
    onEscape: () => {
      const popover = document.querySelector<HTMLElement>(":popover-open");
      if (popover) {
        popover.hidePopover();
      } else if (searchText.get()) {
        searchText.set("");
      } else {
        onEscape?.();
      }
    },
    onShowHelp: () => runAction("openShortcuts"),
  });
  return null;
}
