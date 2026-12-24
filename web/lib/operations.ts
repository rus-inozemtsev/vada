import {
  type BookmarkValues,
  type FolderValues,
  saveBookmark,
  saveFolder,
} from "@/lib/changes";
import type { DroppedItem } from "@/lib/drag";
import { saveChange } from "@/lib/sync";
import type { Bookmark, Folder } from "@/lib/types";

/** Adds a bookmark or changes an existing one. */
export function storeBookmark(
  values: BookmarkValues,
  bookmark?: Bookmark,
): Promise<void> {
  const { id, createdAt } = bookmark ?? {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };
  return saveChange((data) => saveBookmark(data, values, { id, createdAt }));
}

/** Adds a folder or changes an existing one. Returns its identifier. */
export async function storeFolder(
  values: FolderValues,
  folder?: Folder,
): Promise<string> {
  const id = folder?.id ?? crypto.randomUUID();
  await saveChange((data) => saveFolder(data, values, id));
  return id;
}

/** Moves a dropped bookmark or folder to a folder. */
export function moveItem(
  { kind, id }: DroppedItem,
  folderId: string | null,
): Promise<void> {
  return saveChange((data) => {
    if (kind === "bookmark") {
      const bookmark = data.bookmarks.find((item) => item.id === id);
      return bookmark
        ? saveBookmark(data, { ...bookmark, folderId }, bookmark)
        : data;
    }
    const folder = data.folders.find((item) => item.id === id);
    return folder && id !== folderId
      ? saveFolder(data, { name: folder.name, parentId: folderId }, id)
      : data;
  });
}
