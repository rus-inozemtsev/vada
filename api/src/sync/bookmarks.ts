/**
 * @see https://orm.drizzle.team/docs/insert#insert-multiple-rows
 * @see https://orm.drizzle.team/docs/update
 */
import { and, eq, inArray, isNull } from "drizzle-orm";
import type { Transaction } from "../db/client";
import { bookmarks } from "../db/schema";
import { bookmarkFields, normalizeUrl } from "../routes/bookmarks";
import { isUntouched, merge, type Origin } from "./merge";
import { comparePlaces, isMoved } from "./places";
import { chunks, findForeignIds } from "./queries";
import type {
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
    title: title.trim().slice(0, MAX_TITLE_LENGTH) || url,
    folderId,
  };
}

/**
 * Saves the changed bookmarks of a device and deletes the ones that it has deleted.
 *
 * - leaves out addresses that are not web addresses
 * - keeps a deleted bookmark that was changed elsewhere
 * - joins the changes of a known bookmark, and adds a separate bookmark if they contradict each other
 * - leaves out a bookmark that was deleted elsewhere and was only moved out of a deleted folder here
 * - adds the edited bookmarks that were deleted elsewhere and the new ones whose addresses are not saved yet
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
    .select(bookmarkFields)
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId));
  const saved = new Map(rows.map((row) => [row.id, row]));
  const added = new Map<string, typeof bookmarks.$inferInsert>();

  /** Converts a change and its origin to the form of the saved bookmark. */
  const compare = (
    change: BookmarkValues,
    folderId: string | null,
    origin: Origin<BookmarkValues> | undefined,
  ) => {
    const { place, base, sent } = comparePlaces(
      change,
      folderId,
      origin,
      (item) => item.folderId,
      folderChanges,
      resolve,
    );
    return {
      values: cleanBookmark(change, place),
      origin: origin && {
        base: origin.base && cleanBookmark(origin.base, base),
        sent: origin.sent.map((version, index) =>
          cleanBookmark(version, sent[index] ?? null),
        ),
        copyId: origin.copyId,
      },
    };
  };

  const deleted = deletedIds.flatMap((id) => {
    const row = saved.get(id);
    const origin = origins.get(id);
    if (!row || !origin) {
      return row ? [id] : [];
    }
    const { url, title, folderId } = row;
    const known = compare(origin.base ?? row, folderId, origin).origin;
    const isDeleted = !known || isUntouched({ url, title, folderId }, known);
    return isDeleted ? [id, origin.copyId] : [origin.copyId];
  });
  for (const part of chunks(deleted)) {
    await tx
      .delete(bookmarks)
      .where(and(eq(bookmarks.userId, userId), inArray(bookmarks.id, part)));
  }
  for (const id of deleted) {
    saved.delete(id);
  }
  const owners = new Map([...saved.values()].map(({ id, url }) => [url, id]));

  /** Replaces the values of a saved bookmark. */
  const update = async (id: string, values: BookmarkValues) => {
    await tx.update(bookmarks).set(values).where(eq(bookmarks.id, id));
    owners.set(values.url, id);
  };

  /** Adds a bookmark. */
  const add = (id: string, values: BookmarkValues, createdAt: number) => {
    added.set(id, { ...values, id, userId, createdAt: new Date(createdAt) });
    owners.set(values.url, id);
  };

  for (const change of items) {
    const url = normalizeUrl(change.url);
    if (!url || url.length > MAX_URL_LENGTH) {
      continue;
    }
    const { id, createdAt } = change;
    const row = saved.get(id);
    const { values, origin } = compare(
      change,
      row?.folderId ?? null,
      origins.get(id),
    );
    const base = origins.get(id)?.base;
    if (row) {
      const { title, folderId } = row;
      const current = { url: row.url, title, folderId };
      const { item, hasConflict } = merge(current, values, origin);
      if (!hasConflict) {
        await update(id, item);
      } else if (origin && saved.has(origin.copyId)) {
        await update(origin.copyId, values);
      } else if (origin) {
        add(origin.copyId, values, createdAt);
      }
    } else if (base) {
      if (
        base.url !== change.url ||
        base.title !== change.title ||
        isMoved(change.folderId, base.folderId, folderChanges)
      ) {
        add(id, { ...values, folderId: resolve(change.folderId) }, createdAt);
      }
    } else if (!owners.has(url)) {
      add(id, values, createdAt);
    } else if (values.folderId) {
      const { folderId } = values;
      const ownerId = owners.get(url) ?? id;
      const pending = added.get(ownerId);
      if (pending) {
        pending.folderId ??= folderId;
      } else {
        await tx
          .update(bookmarks)
          .set({ folderId })
          .where(and(eq(bookmarks.id, ownerId), isNull(bookmarks.folderId)));
      }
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
