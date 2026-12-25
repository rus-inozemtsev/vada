/**
 * @see https://orm.drizzle.team/docs/insert#insert-multiple-rows
 * @see https://orm.drizzle.team/docs/update
 */
import { and, eq, inArray, isNull } from "drizzle-orm";
import type { Transaction } from "../db/client";
import { bookmarks } from "../db/schema";
import { bookmarkFields, normalizeUrl } from "../routes/bookmarks";
import { addVersion, findTarget, indexVersions, isSame, merge } from "./merge";
import { comparePlaces, isMoved } from "./places";
import { chunks, findForeignIds } from "./queries";
import type {
  BookmarkChange,
  BookmarkChanges,
  BookmarkValues,
  FolderChanges,
  ResolveFolder,
} from "./types";

/** Longest title of a bookmark. */
const MAX_TITLE_LENGTH = 1000;

/** Longest address of a bookmark. */
const MAX_URL_LENGTH = 8192;

/** Converts the values of a bookmark to the form in which they are saved. */
function cleanBookmark(
  { url: text, title }: BookmarkValues,
  folderId: string | null,
): BookmarkValues {
  const url = normalizeUrl(text) ?? "";
  return {
    url,
    title: title.trim().slice(0, MAX_TITLE_LENGTH).trim() || url,
    folderId,
  };
}

/**
 * Saves the changed bookmarks of a device and deletes the ones that it has deleted.
 *
 * - leaves out the versions that were received before and the addresses that are not web addresses
 * - keeps a deleted bookmark that was changed elsewhere
 * - joins the changes of a known bookmark, and adds a separate bookmark if they contradict each other
 * - leaves out a bookmark that was deleted elsewhere and was only moved out of a deleted folder here
 * - adds the edited and returned bookmarks that do not exist and the new ones whose addresses are not saved yet
 * - puts a saved bookmark without a folder in the folder of a new one with the same address
 */
export async function saveBookmarks(
  tx: Transaction,
  userId: string,
  { bookmarks: items, deletedIds, origins }: BookmarkChanges,
  folderChanges: FolderChanges,
  resolve: ResolveFolder,
): Promise<void> {
  const rows = await tx
    .select({ ...bookmarkFields, versions: bookmarks.versions })
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId));
  const saved = new Map(rows.map((row) => [row.id, row]));
  const received = indexVersions(rows);
  const added = new Map<string, typeof bookmarks.$inferInsert>();
  const addedChanges: BookmarkChange[] = [];

  /** Finds the folder of a changed bookmark and the folder that the device knew before. */
  const findPlaces = (
    current: string | null,
    previous: string | null,
    folderId: string | null,
  ) => comparePlaces(current, previous, folderId, folderChanges, resolve);

  const deleted = deletedIds.flatMap((id) => {
    const origin = origins.get(id);
    if (!origin) {
      return saved.has(id) ? [id] : [];
    }
    const target = findTarget(id, origin, received);
    const row = saved.get(target.id);
    if (!row || !target.base) {
      return [];
    }
    const { folderId } = target.base;
    const { base } = findPlaces(folderId, folderId, row.folderId);
    const isKnown = isSame(
      cleanBookmark(row, row.folderId),
      cleanBookmark(target.base, base),
    );
    return isKnown ? [row.id] : [];
  });
  for (const part of chunks(deleted)) {
    await tx
      .delete(bookmarks)
      .where(and(eq(bookmarks.userId, userId), inArray(bookmarks.id, part)));
  }
  for (const id of deleted) {
    saved.delete(id);
  }

  /** Adds a bookmark. */
  const add = (change: BookmarkChange, folderId: string | null) => {
    const { createdAt } = change;
    const isTaken = saved.has(change.id) || added.has(change.id);
    const id = isTaken ? crypto.randomUUID() : change.id;
    added.set(id, {
      ...cleanBookmark(change, folderId),
      id,
      userId,
      createdAt: new Date(createdAt),
      versions: addVersion([], origins.get(change.id)),
    });
  };

  for (const change of items) {
    const url = normalizeUrl(change.url);
    const origin = origins.get(change.id);
    if (
      !url ||
      url.length > MAX_URL_LENGTH ||
      (origin && received.has(origin.version))
    ) {
      continue;
    }
    const { id, base } = findTarget(change.id, origin, received);
    const row = saved.get(id);
    if (!row) {
      addedChanges.push(change);
      continue;
    }
    const places = base
      ? findPlaces(change.folderId, base.folderId, row.folderId)
      : { change: resolve(change.folderId), base: null };
    const { item, hasConflict } = merge(
      cleanBookmark(row, row.folderId),
      cleanBookmark(change, places.change),
      base && cleanBookmark(base, places.base),
    );
    if (hasConflict) {
      add(change, places.change);
    } else {
      const versions = addVersion(row.versions, origin);
      Object.assign(row, item, { versions });
      await tx
        .update(bookmarks)
        .set({ ...item, versions })
        .where(eq(bookmarks.id, id));
    }
  }

  const owners = new Map(
    [...saved.values(), ...added.values()].map(({ id, url }) => [url, id]),
  );
  for (const change of addedChanges) {
    const { id, title, folderId } = change;
    const origin = origins.get(id);
    const base = origin?.base;
    const url = normalizeUrl(change.url) ?? "";
    const place = resolve(folderId);
    const ownerId = owners.get(url);
    if (base && !origin.isReturned) {
      const isEdited =
        base.url !== change.url ||
        base.title !== title ||
        isMoved(folderId, base.folderId, folderChanges);
      if (isEdited) {
        add(change, place);
      }
    } else if (origin?.isReturned || !ownerId) {
      add(change, place);
      owners.set(url, id);
    } else if (added.has(ownerId)) {
      const owner = added.get(ownerId);
      if (owner) {
        owner.folderId ??= place;
      }
    } else if (place) {
      await tx
        .update(bookmarks)
        .set({ folderId: place })
        .where(and(eq(bookmarks.id, ownerId), isNull(bookmarks.folderId)));
    }
  }

  const foreign = await findForeignIds(tx, bookmarks, userId, [
    ...added.keys(),
  ]);
  for (const part of chunks([...added])) {
    await tx.insert(bookmarks).values(
      part.map(([id, bookmark]) => ({
        ...bookmark,
        id: foreign.has(id) ? crypto.randomUUID() : id,
      })),
    );
  }
}
