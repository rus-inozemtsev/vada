/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/select
 * @see https://bun.sh/docs/runtime/hashing#bun-cryptohasher
 */
import { asc, desc, eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import type { TSchema } from "typebox";
import type { Transaction } from "../db/client";
import { bookmarks, folders } from "../db/schema";
import { saveBookmarks } from "../sync/bookmarks";
import { deleteFolders, saveFolders } from "../sync/folders";
import type { Origin } from "../sync/merge";
import { userPlugin } from "../user";
import { bookmarkFields } from "./bookmarks";
import { changeTree, folderFields } from "./folders";

/** Largest number of items of one kind in a request. */
const MAX_ITEMS = 50_000;

/** Largest number of replaced versions of an item. */
const MAX_SENT = 100;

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

/** Describes what a device knows about the items of one kind that it has changed or deleted. */
function originsSchema<T extends TSchema>(item: T) {
  return t.Optional(
    t.Array(
      t.Object({
        id: idSchema,
        base: t.Nullable(item),
        version: idSchema,
        sent: t.Array(t.Object({ id: idSchema, item }), { maxItems: MAX_SENT }),
        isReturned: t.Boolean(),
      }),
      { maxItems: 2 * MAX_ITEMS },
    ),
  );
}

/** Collects the origins by the identifiers of the items. */
function indexOrigins<T>(items: (Origin<T> & { id: string })[] = []) {
  return new Map(items.map((origin) => [origin.id, origin]));
}

/** All folders and bookmarks of a user in the format of the answer. */
type Library = Awaited<ReturnType<typeof loadLibrary>>;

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

/**
 * Prepares the answer to a device.
 *
 * - calculates the revision of the library from its contents
 * - leaves the contents out if the device has the same revision
 */
function describeLibrary(library: Library, knownRevision?: string) {
  const revision = new Bun.CryptoHasher("sha256")
    .update(JSON.stringify(library))
    .digest("hex");
  return revision === knownRevision
    ? { revision, isUnchanged: true }
    : { revision, ...library };
}

/** Route that exchanges changes with a device that keeps its own copy of the bookmarks. */
export const syncRoutes = new Elysia().use(userPlugin).post(
  "/sync",
  {
    signedIn: true,
    body: t.Object({
      /** Account to which the data of the device belongs. */
      userId: t.Optional(t.String()),
      /** Revision of the library that the device keeps without changes. */
      revision: t.Optional(t.String()),
      folders: t.Array(folderSchema, { maxItems: MAX_ITEMS }),
      bookmarks: t.Array(bookmarkSchema, { maxItems: MAX_ITEMS }),
      deletedFolders: t.Array(idSchema, { maxItems: MAX_ITEMS }),
      deletedBookmarks: t.Array(idSchema, { maxItems: MAX_ITEMS }),
      /** Previous versions of the changed and deleted folders. */
      folderOrigins: originsSchema(folderSchema),
      /** Previous versions of the changed and deleted bookmarks. */
      bookmarkOrigins: originsSchema(bookmarkSchema),
    }),
  },
  ({ userId, body, status }) => {
    if (body.userId !== undefined && body.userId !== userId) {
      return status(409, { error: "other_account" });
    }
    const folderChanges = {
      folders: body.folders,
      deletedIds: new Set(body.deletedFolders),
      origins: indexOrigins(body.folderOrigins),
    };
    const bookmarkChanges = {
      bookmarks: body.bookmarks,
      deletedIds: body.deletedBookmarks,
      origins: indexOrigins(body.bookmarkOrigins),
    };
    return changeTree(userId, async (tx) => {
      const resolve = await saveFolders(tx, userId, folderChanges);
      await saveBookmarks(tx, userId, bookmarkChanges, folderChanges, resolve);
      await deleteFolders(tx, userId, folderChanges, resolve);
      return describeLibrary(await loadLibrary(tx, userId), body.revision);
    });
  },
);
