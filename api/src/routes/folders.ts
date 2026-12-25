/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/transactions
 * @see https://www.postgresql.org/docs/current/queries-with.html#QUERIES-WITH-RECURSIVE
 * @see https://www.postgresql.org/docs/current/explicit-locking.html#ADVISORY-LOCKS
 */
import { and, asc, eq, sql } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db, type Transaction } from "../db/client";
import { bookmarks, folders } from "../db/schema";
import { userPlugin } from "../user";

/** Fields of a folder that the API returns. */
export const folderFields = {
  id: folders.id,
  parentId: folders.parentId,
  name: folders.name,
};

const nameSchema = t.String({ minLength: 1, maxLength: 200, pattern: "\\S" });
const parentSchema = t.Nullable(t.String({ format: "uuid" }));
const paramsSchema = t.Object({ id: t.String({ format: "uuid" }) });

/** Tells whether a change of an item has none of the known fields. */
export function isEmptyChange(values: object): boolean {
  return Object.keys(values).length === 0;
}

/** Condition that selects a folder of a user. */
function ownFolder(userId: string, id: string) {
  return and(eq(folders.id, id), eq(folders.userId, userId));
}

/**
 * Runs a change of the folder tree of a user.
 *
 * - opens a transaction
 * - waits until other changes of the same tree are finished
 * - runs the change
 */
export function changeTree<T>(
  userId: string,
  change: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${userId}, 0))`,
    );
    return change(tx);
  });
}

/** Checks that a folder exists and belongs to a user. */
export async function hasFolder(
  tx: Transaction,
  userId: string,
  id: string,
): Promise<boolean> {
  const rows = await tx
    .select({ id: folders.id })
    .from(folders)
    .where(ownFolder(userId, id));
  return rows.length > 0;
}

/**
 * Checks whether a folder is inside another folder or is the same folder.
 *
 * - walks from the folder to the top of the tree
 * - returns true if the other folder is on the way
 */
async function isInside(
  tx: Transaction,
  id: string,
  ancestorId: string,
): Promise<boolean> {
  const rows = await tx.execute(sql`
    with recursive path as (
      select id, parent_id from folders where id = ${id}
      union
      select f.id, f.parent_id from folders f join path p on f.id = p.parent_id
    )
    select 1 from path where id = ${ancestorId}
  `);
  return rows.length > 0;
}

/**
 * Deletes a folder and keeps its contents.
 *
 * - returns false if the user has no such folder
 * - moves the folders and the bookmarks from the folder one level up
 * - deletes the folder
 */
export async function removeFolder(
  tx: Transaction,
  userId: string,
  id: string,
): Promise<boolean> {
  const [folder] = await tx
    .select(folderFields)
    .from(folders)
    .where(ownFolder(userId, id));
  if (!folder) {
    return false;
  }
  const { parentId } = folder;
  await tx.update(folders).set({ parentId }).where(eq(folders.parentId, id));
  await tx
    .update(bookmarks)
    .set({ folderId: parentId })
    .where(eq(bookmarks.folderId, id));
  await tx.delete(folders).where(eq(folders.id, id));
  return true;
}

/** Routes of the folder tree. */
export const folderRoutes = new Elysia({ prefix: "/folders" })
  .use(userPlugin)
  .get("/", { signedIn: true }, ({ userId }) =>
    db
      .select(folderFields)
      .from(folders)
      .where(eq(folders.userId, userId))
      .orderBy(asc(folders.name), asc(folders.id)),
  )
  .post(
    "/",
    {
      signedIn: true,
      body: t.Object({ name: nameSchema, parentId: parentSchema }),
    },
    ({ userId, body, status }) =>
      changeTree(userId, async (tx) => {
        if (body.parentId && !(await hasFolder(tx, userId, body.parentId))) {
          return status(404, { error: "folder_not_found" });
        }
        const [folder] = await tx
          .insert(folders)
          .values({
            userId,
            parentId: body.parentId,
            name: body.name.trim(),
          })
          .returning(folderFields);
        return status(201, folder);
      }),
  )
  .patch(
    "/:id",
    {
      signedIn: true,
      params: paramsSchema,
      body: t.Partial(t.Object({ name: nameSchema, parentId: parentSchema })),
    },
    ({ userId, params, body, status }) => {
      if (isEmptyChange(body)) {
        return status(422, { error: "invalid_request" });
      }
      return changeTree(userId, async (tx) => {
        if (body.parentId) {
          if (!(await hasFolder(tx, userId, body.parentId))) {
            return status(404, { error: "folder_not_found" });
          }
          if (await isInside(tx, body.parentId, params.id)) {
            return status(409, { error: "folder_cycle" });
          }
        }
        const [folder] = await tx
          .update(folders)
          .set({ name: body.name?.trim(), parentId: body.parentId })
          .where(ownFolder(userId, params.id))
          .returning(folderFields);
        return folder ?? status(404, { error: "folder_not_found" });
      });
    },
  )
  .delete(
    "/:id",
    { signedIn: true, params: paramsSchema },
    ({ userId, params, status }) =>
      changeTree(userId, async (tx) => {
        if (!(await removeFolder(tx, userId, params.id))) {
          return status(404, { error: "folder_not_found" });
        }
        return status(204);
      }),
  );
