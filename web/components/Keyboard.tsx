"use client";

import { runAction, runChange } from "@/lib/actions";
import { focusedBookmark, focusedSection, focusSections } from "@/lib/focus";
import { library } from "@/lib/library";
import { removeBookmark, removeFolder, undoRemoval } from "@/lib/removal";
import { SECTIONS_PANEL } from "@/lib/element-ids";
import { openForm, searchText } from "@/lib/state";
import type { Bookmark, Folder } from "@/lib/types";
import { useShortcuts } from "@/lib/use-shortcuts";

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

/** Handles the keys of the bookmark manager. */
export function Keyboard() {
  useShortcuts({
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
    onShowSections: () => {
      document.getElementById(SECTIONS_PANEL)?.showPopover();
      focusSections();
    },
    onEscape: () => searchText.set(""),
    onShowHelp: () => runAction("openShortcuts"),
  });
  return null;
}
