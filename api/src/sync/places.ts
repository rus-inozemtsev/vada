import type { FolderChanges, ResolveFolder } from "./types";

/** Folder of a changed item in a merge with the saved item. */
interface Places {
  /** Folder to which the device moves the item. */
  change: string | null;
  /** Folder that the device knew before. */
  base: string | null;
}

/**
 * Tells whether the user of a device has moved an item to another folder.
 *
 * - follows the previous folder up through the folders that the device has deleted
 * - compares the result with the current folder
 */
export function isMoved(
  current: string | null,
  previous: string | null,
  { deletedIds, origins }: FolderChanges,
): boolean {
  const visited = new Set<string>();
  let expected = previous;
  while (
    expected &&
    expected !== current &&
    deletedIds.has(expected) &&
    !visited.has(expected)
  ) {
    visited.add(expected);
    const origin = origins.get(expected);
    const folder = origin?.sent.at(-1)?.item ?? origin?.base;
    expected = folder?.parentId ?? null;
  }
  return current !== previous && current !== expected;
}

/**
 * Compares the folder of a changed item with the saved one.
 *
 * - keeps the saved folder if the user of the device has not moved the item
 * - treats the saved folder as known if the previous folder does not exist
 */
export function comparePlaces(
  current: string | null,
  previous: string | null,
  saved: string | null,
  changes: FolderChanges,
  resolve: ResolveFolder,
): Places {
  const known = resolve(previous);
  const isDeleted = previous !== null && known === null;
  return {
    change: isMoved(current, previous, changes) ? resolve(current) : saved,
    base: isDeleted ? saved : known,
  };
}
