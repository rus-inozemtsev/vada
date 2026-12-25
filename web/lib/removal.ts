import {
  deleteBookmark,
  deleteFolder,
  restore,
  selectFolder,
} from "@/lib/changes";
import { focusAfterRemoval, focusBookmark, focusSection } from "@/lib/focus";
import { library } from "@/lib/library";
import { openSection } from "@/lib/section";
import { createStore } from "@/lib/store";
import { saveChange } from "@/lib/sync";
import type { Bookmark, Contents, Folder } from "@/lib/types";

/** Time during which a deletion can be undone, in milliseconds. */
const UNDO_TIME = 10_000;

/** Deletion that the user can undo. */
interface Removal {
  /** Identifier of the deleted item. */
  id: string;
  /** Previous state of the deleted item and of the items inside it. */
  items: Contents;
  /** Moves the focus to the returned item. */
  onUndo: () => void;
}

/** Latest deletion while it can be undone. */
export const removal = createStore<Removal | null>(null);

/** Offers to undo a deletion for a limited time. */
function offerUndo(next: Removal): void {
  removal.set(next);
  setTimeout(() => {
    if (removal.get() === next) {
      removal.set(null);
    }
  }, UNDO_TIME);
}

/** Deletes a bookmark and moves the focus to its neighbor. */
export async function removeBookmark(bookmark: Bookmark): Promise<void> {
  const { id } = bookmark;
  const moveFocus = focusAfterRemoval(id);
  await saveChange((data) => deleteBookmark(data, id), UNDO_TIME);
  offerUndo({
    id,
    items: { folders: [], bookmarks: [bookmark] },
    onUndo: () => focusBookmark(id),
  });
  setTimeout(moveFocus);
}

/** Deletes a folder and opens its parent. */
export async function removeFolder({ id, parentId }: Folder): Promise<void> {
  const items = selectFolder(
    library.get() ?? { folders: [], bookmarks: [] },
    id,
  );
  const next = parentId ?? "all";
  await saveChange((data) => deleteFolder(data, id), UNDO_TIME);
  offerUndo({
    id,
    items,
    onUndo: () => {
      openSection(id);
      setTimeout(() => focusSection(id));
    },
  });
  openSection(next);
  setTimeout(() => focusSection(next));
}

/** Returns the item that was just deleted. */
export async function undoRemoval(): Promise<void> {
  const last = removal.get();
  if (last) {
    removal.set(null);
    await saveChange((data) => restore(data, last.id, last.items));
    setTimeout(last.onUndo);
  }
}
