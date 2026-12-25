import type { Origin } from "./merge";
import type { FolderChanges, ResolveFolder } from "./types";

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
    expected = origins.get(expected)?.base?.parentId ?? null;
  }
  return current !== previous && current !== expected;
}

/**
 * Finds the folder of a changed item and the folders that the device knows.
 *
 * - keeps the saved folder if the user of the device has not moved the item
 * - treats the saved folder as known if the previous folder does not exist
 */
export function comparePlaces<T>(
  change: T,
  saved: string | null,
  origin: Origin<T> | undefined,
  getPlace: (item: T) => string | null,
  changes: FolderChanges,
  resolve: ResolveFolder,
) {
  const sent = (origin?.sent ?? []).map((item) => resolve(getPlace(item)));
  const current = getPlace(change);
  if (!origin?.base) {
    return { place: resolve(current), base: null, sent };
  }
  const base = getPlace(origin.base);
  const isKept = !isMoved(current, base, changes) && !sent.includes(saved);
  return {
    place: isKept ? saved : resolve(current),
    base: resolve(base) === base ? base : saved,
    sent,
  };
}
