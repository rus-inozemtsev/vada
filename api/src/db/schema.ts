/**
 * @see https://orm.drizzle.team/docs/sql-schema-declaration
 * @see https://orm.drizzle.team/docs/indexes-constraints
 */
import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/** Folders of the users. A folder without a parent is at the top of the tree. */
export const folders = pgTable(
  "folders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    parentId: uuid("parent_id").references((): AnyPgColumn => folders.id),
    name: text("name").notNull(),
    /** Identifiers of the latest versions that were received from the devices. */
    versions: uuid("versions")
      .array()
      .notNull()
      .default(sql`'{}'::uuid[]`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("folders_user_id_idx").on(table.userId),
    index("folders_parent_id_idx").on(table.parentId),
  ],
);

/** Bookmarks of the users. */
export const bookmarks = pgTable(
  "bookmarks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    folderId: uuid("folder_id").references(() => folders.id),
    url: text("url").notNull(),
    title: text("title").notNull(),
    /** Identifiers of the latest versions that were received from the devices. */
    versions: uuid("versions")
      .array()
      .notNull()
      .default(sql`'{}'::uuid[]`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("bookmarks_user_id_url_md5_idx").on(
      table.userId,
      sql`md5(${table.url})`,
    ),
    index("bookmarks_user_id_created_at_idx").on(table.userId, table.createdAt),
    index("bookmarks_folder_id_idx").on(table.folderId),
  ],
);
