/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/insert#insert-returning
 * @see https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-LIKE
 */
import { and, desc, eq, ilike, isNull, or, type SQL, sql } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "../db/client";
import { bookmarks } from "../db/schema";
import { userPlugin } from "../user";
import { changeTree, hasFolder, isEmptyChange } from "./folders";

/** Number of bookmarks on one page of the list. */
const PAGE_SIZE = 100;

/** Value of the folder filter that selects bookmarks outside folders. */
const NO_FOLDER = "none";

/** Schemes of the addresses that can be saved. */
const PROTOCOLS = ["http:", "https:"];

/** Fields of a bookmark that the API returns. */
export const bookmarkFields = {
  id: bookmarks.id,
  folderId: bookmarks.folderId,
  url: bookmarks.url,
  title: bookmarks.title,
  createdAt: bookmarks.createdAt,
};

const urlSchema = t.String({ minLength: 1, maxLength: 8192 });
const titleSchema = t.String({ maxLength: 1000 });
const folderSchema = t.Nullable(t.String({ format: "uuid" }));
const paramsSchema = t.Object({ id: t.String({ format: "uuid" }) });

/**
 * Converts an address to its canonical form.
 *
 * - parses the address
 * - returns null if it is not a web address
 * - returns the normalized text
 */
export function normalizeUrl(value: string): string | null {
  const url = URL.parse(value.trim());
  return url && PROTOCOLS.includes(url.protocol) ? url.href : null;
}

/** Condition that selects a bookmark of a user. */
function ownBookmark(userId: string, id: string) {
  return and(eq(bookmarks.id, id), eq(bookmarks.userId, userId));
}

/** Condition that selects the bookmark of a user with the given address. */
function sameAddress(userId: string, url: string) {
  return and(
    eq(bookmarks.userId, userId),
    sql`md5(${bookmarks.url}) = md5(${url})`,
  );
}

/**
 * Builds the conditions of a search.
 *
 * - splits the query into words
 * - requires each word in the title or in the address
 */
function matchWords(query: string): (SQL | undefined)[] {
  return query
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const pattern = `%${word.replace(/[\\%_]/g, "\\$&")}%`;
      return or(ilike(bookmarks.title, pattern), ilike(bookmarks.url, pattern));
    });
}

/** Builds the condition of the folder filter. */
function inFolder(folder: string | undefined): SQL | undefined {
  if (!folder) {
    return undefined;
  }
  return folder === NO_FOLDER
    ? isNull(bookmarks.folderId)
    : eq(bookmarks.folderId, folder);
}

/** Routes of the bookmarks. */
export const bookmarkRoutes = new Elysia({ prefix: "/bookmarks" })
  .use(userPlugin)
  .get(
    "/",
    {
      signedIn: true,
      query: t.Object({
        folder: t.Optional(
          t.Union([t.Literal(NO_FOLDER), t.String({ format: "uuid" })]),
        ),
        q: t.Optional(t.String({ maxLength: 200 })),
        offset: t.Optional(t.Integer({ minimum: 0 })),
      }),
    },
    async ({ userId, query }) => {
      const rows = await db
        .select(bookmarkFields)
        .from(bookmarks)
        .where(
          and(
            eq(bookmarks.userId, userId),
            inFolder(query.folder),
            ...matchWords(query.q ?? ""),
          ),
        )
        .orderBy(desc(bookmarks.createdAt), desc(bookmarks.id))
        .limit(PAGE_SIZE + 1)
        .offset(query.offset ?? 0);
      return {
        items: rows.slice(0, PAGE_SIZE),
        hasMore: rows.length > PAGE_SIZE,
      };
    },
  )
  .post(
    "/",
    {
      signedIn: true,
      body: t.Object({
        url: urlSchema,
        title: t.Optional(titleSchema),
        folderId: t.Optional(folderSchema),
      }),
    },
    ({ userId, body, status }) => {
      const url = normalizeUrl(body.url);
      if (!url) {
        return status(422, { error: "invalid_url" });
      }
      return changeTree(userId, async (tx) => {
        const { folderId } = body;
        if (folderId && !(await hasFolder(tx, userId, folderId))) {
          return status(404, { error: "folder_not_found" });
        }
        const [existing] = await tx
          .select(bookmarkFields)
          .from(bookmarks)
          .where(sameAddress(userId, url))
          .limit(1);
        if (existing) {
          return existing;
        }
        const [created] = await tx
          .insert(bookmarks)
          .values({ userId, folderId, url, title: body.title?.trim() || url })
          .returning(bookmarkFields);
        return status(201, created);
      });
    },
  )
  .patch(
    "/:id",
    {
      signedIn: true,
      params: paramsSchema,
      body: t.Partial(
        t.Object({
          url: urlSchema,
          title: titleSchema,
          folderId: folderSchema,
        }),
      ),
    },
    ({ userId, params, body, status }) => {
      if (isEmptyChange(body)) {
        return status(422, { error: "invalid_request" });
      }
      const url = body.url === undefined ? undefined : normalizeUrl(body.url);
      if (url === null) {
        return status(422, { error: "invalid_url" });
      }
      return changeTree(userId, async (tx) => {
        const { folderId } = body;
        if (folderId && !(await hasFolder(tx, userId, folderId))) {
          return status(404, { error: "folder_not_found" });
        }
        if (url) {
          const existing = await tx
            .select({ id: bookmarks.id })
            .from(bookmarks)
            .where(sameAddress(userId, url));
          const isOwn = existing.some(({ id }) => id === params.id);
          if (existing.length > 0 && !isOwn) {
            return status(409, { error: "bookmark_exists" });
          }
        }
        const [bookmark] = await tx
          .update(bookmarks)
          .set({
            folderId,
            url,
            title:
              body.title === undefined
                ? undefined
                : body.title.trim() || sql`coalesce(${url ?? null}, url)`,
          })
          .where(ownBookmark(userId, params.id))
          .returning(bookmarkFields);
        return bookmark ?? status(404, { error: "bookmark_not_found" });
      });
    },
  )
  .delete(
    "/:id",
    { signedIn: true, params: paramsSchema },
    async ({ userId, params, status }) => {
      const rows = await db
        .delete(bookmarks)
        .where(ownBookmark(userId, params.id))
        .returning({ id: bookmarks.id });
      return rows.length > 0
        ? status(204)
        : status(404, { error: "bookmark_not_found" });
    },
  );
