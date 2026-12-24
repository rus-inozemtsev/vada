/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/insert#insert-multiple-rows
 */
import { and, asc, desc, eq, inArray, isNull, ne } from "drizzle-orm";
import { Elysia, t } from "elysia";
import type { Transaction } from "../db/client";
import { bookmarks, folders } from "../db/schema";
import { userPlugin } from "../user";
import { bookmarkFields, normalizeUrl } from "./bookmarks";
import { changeTree, folderFields, removeFolder } from "./folders";

/** Largest number of items of one kind in a request. */
const MAX_ITEMS = 50_000;

/** Number of items in one database query. */
const CHUNK_SIZE = 1000;

/** Longest name of a folder. */
const MAX_NAME_LENGTH = 200;

/** Longest title of a bookmark. */
const MAX_TITLE_LENGTH = 1000;

/** Longest address of a bookmark. */
const MAX_URL_LENGTH = 8192;

const idSchema = t.String({ format: "uuid" });

const folderSchema = t.Object({
  id: idSchema,
  parentId: t.Nullable(idSchema),
  name: t.String(),
});

const bookmarkSchema = t.Object({
  id: idSchema,
  folderId: t.Nullable(idSchema),
  url: t.String(),
  title: t.String(),
  createdAt: t.Integer({ minimum: 0, maximum: 8.64e15 }),
});

type FolderChange = typeof folderSchema.static;
type BookmarkChange = typeof bookmarkSchema.static;

/** Splits a list into parts for separate queries. */
function chunks<T>(items: T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / CHUNK_SIZE) }, (_, i) =>
    items.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE),
  );
}

/** Returns the identifiers from the list that belong to items of other users. */
async function findForeignIds(
  tx: Transaction,
  table: typeof folders | typeof bookmarks,
  userId: string,
  ids: string[],
): Promise<Set<string>> {
  const foreign = new Set<string>();
  for (const part of chunks(ids)) {
    const rows = await tx
      .select({ id: table.id })
      .from(table)
      .where(and(inArray(table.id, part), ne(table.userId, userId)));
    for (const { id } of rows) {
      foreign.add(id);
    }
  }
  return foreign;
}

/**
 * Saves the changed folders of a device.
 *
 * - adds the new folders, each one after its parent
 * - uses an existing folder with the same name and parent in place of a new one
 * - renames and moves the known folders, except for a move that makes a cycle
 * - returns a function that finds the saved folder for an identifier of the device
 */
async function saveFolders(
  tx: Transaction,
  userId: string,
  changes: FolderChange[],
  deletedIds: Set<string>,
): Promise<(id: string | null) => string | null> {
  const rows = await tx
    .select(folderFields)
    .from(folders)
    .where(eq(folders.userId, userId));
  const saved = new Map(rows.map((folder) => [folder.id, folder]));
  const reusable = rows.filter(({ id }) => !deletedIds.has(id));
  const known = changes.filter(({ id }) => saved.has(id));
  const added = new Map(
    changes.filter(({ id }) => !saved.has(id)).map((item) => [item.id, item]),
  );
  const foreign = await findForeignIds(tx, folders, userId, [...added.keys()]);
  const savedIds = new Map<string, string | null>();

  /** Returns the saved folder for an identifier of the device. */
  const resolve = (id: string | null): string | null =>
    id && (savedIds.get(id) ?? (saved.has(id) ? id : null));

  /** Adds a new folder after the new folders above it. */
  const add = async (first: FolderChange) => {
    const path: FolderChange[] = [];
    let next: FolderChange | undefined = first;
    while (next && !savedIds.has(next.id)) {
      savedIds.set(next.id, null);
      path.unshift(next);
      next = next.parentId ? added.get(next.parentId) : undefined;
    }
    for (const change of path) {
      const parentId = resolve(change.parentId);
      const name = change.name.trim().slice(0, MAX_NAME_LENGTH) || "?";
      const same = reusable.find(
        (folder) => folder.parentId === parentId && folder.name === name,
      );
      const id =
        same?.id ?? (foreign.has(change.id) ? crypto.randomUUID() : change.id);
      if (!same) {
        await tx.insert(folders).values({ id, userId, parentId, name });
        saved.set(id, { id, parentId, name });
      }
      savedIds.set(change.id, id);
    }
  };

  /** Checks whether a folder is the given one or is inside it. */
  const isInside = (id: string | null, ancestorId: string) => {
    for (let next = id; next; next = saved.get(next)?.parentId ?? null) {
      if (next === ancestorId) {
        return true;
      }
    }
    return false;
  };

  for (const change of added.values()) {
    await add(change);
  }
  for (const change of known) {
    const folder = saved.get(change.id);
    if (folder) {
      const parentId = resolve(change.parentId);
      if (!isInside(parentId, folder.id)) {
        folder.parentId = parentId;
      }
      folder.name = change.name.trim().slice(0, MAX_NAME_LENGTH) || folder.name;
      await tx
        .update(folders)
        .set({ name: folder.name, parentId: folder.parentId })
        .where(eq(folders.id, folder.id));
    }
  }
  return resolve;
}

/**
 * Saves the changed bookmarks of a device.
 *
 * - leaves out addresses that are not web addresses
 * - updates the known bookmarks, and keeps the address if another bookmark has the new one
 * - adds the new bookmarks whose addresses are not saved yet
 * - puts a saved bookmark without a folder in the folder of a new one with the same address
 */
async function saveBookmarks(
  tx: Transaction,
  userId: string,
  changes: BookmarkChange[],
  resolveFolder: (id: string | null) => string | null,
): Promise<void> {
  const rows = await tx
    .select({ id: bookmarks.id, url: bookmarks.url })
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId));
  const urls = new Map(rows.map(({ id, url }) => [id, url]));
  const owners = new Map(rows.map(({ id, url }) => [url, id]));
  const added: (typeof bookmarks.$inferInsert & { id: string })[] = [];

  for (const change of changes) {
    const url = normalizeUrl(change.url);
    if (!url || url.length > MAX_URL_LENGTH) {
      continue;
    }
    const { id } = change;
    const folderId = resolveFolder(change.folderId);
    const title = change.title.trim().slice(0, MAX_TITLE_LENGTH) || url;
    const previousUrl = urls.get(id);
    if (previousUrl !== undefined) {
      const isFree = !owners.has(url);
      if (isFree) {
        owners.delete(previousUrl);
        owners.set(url, id);
        urls.set(id, url);
      }
      await tx
        .update(bookmarks)
        .set({ folderId, title, url: isFree ? url : undefined })
        .where(eq(bookmarks.id, id));
    } else if (!owners.has(url)) {
      owners.set(url, id);
      const createdAt = new Date(change.createdAt);
      added.push({ id, userId, folderId, url, title, createdAt });
    } else if (folderId) {
      await tx
        .update(bookmarks)
        .set({ folderId })
        .where(
          and(
            eq(bookmarks.id, owners.get(url) ?? id),
            isNull(bookmarks.folderId),
          ),
        );
    }
  }

  const ids = added.map(({ id }) => id);
  const foreign = await findForeignIds(tx, bookmarks, userId, ids);
  for (const part of chunks(added)) {
    await tx.insert(bookmarks).values(
      part.map((bookmark) => ({
        ...bookmark,
        id: foreign.has(bookmark.id) ? crypto.randomUUID() : bookmark.id,
      })),
    );
  }
}

/** Returns all folders and bookmarks of a user. */
async function loadLibrary(tx: Transaction, userId: string) {
  const folderRows = await tx
    .select(folderFields)
    .from(folders)
    .where(eq(folders.userId, userId))
    .orderBy(asc(folders.name), asc(folders.id));
  const bookmarkRows = await tx
    .select(bookmarkFields)
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId))
    .orderBy(desc(bookmarks.createdAt), desc(bookmarks.id));
  return {
    folders: folderRows,
    bookmarks: bookmarkRows.map((bookmark) => ({
      ...bookmark,
      createdAt: bookmark.createdAt.getTime(),
    })),
  };
}

/** Route that exchanges changes with a device that keeps its own copy of the bookmarks. */
export const syncRoutes = new Elysia().use(userPlugin).post(
  "/sync",
  ({ userId, body, status }) => {
    if (body.userId !== undefined && body.userId !== userId) {
      return status(409, { error: "other_account" });
    }
    return changeTree(userId, async (tx) => {
      for (const part of chunks(body.deletedBookmarks)) {
        await tx
          .delete(bookmarks)
          .where(
            and(eq(bookmarks.userId, userId), inArray(bookmarks.id, part)),
          );
      }
      const resolveFolder = await saveFolders(
        tx,
        userId,
        body.folders,
        new Set(body.deletedFolders),
      );
      await saveBookmarks(tx, userId, body.bookmarks, resolveFolder);
      for (const id of body.deletedFolders) {
        await removeFolder(tx, userId, id);
      }
      return loadLibrary(tx, userId);
    });
  },
  {
    signedIn: true,
    body: t.Object({
      /** Account to which the data of the device belongs. */
      userId: t.Optional(t.String()),
      folders: t.Array(folderSchema, { maxItems: MAX_ITEMS }),
      bookmarks: t.Array(bookmarkSchema, { maxItems: MAX_ITEMS }),
      deletedFolders: t.Array(idSchema, { maxItems: MAX_ITEMS }),
      deletedBookmarks: t.Array(idSchema, { maxItems: MAX_ITEMS }),
    }),
  },
);
