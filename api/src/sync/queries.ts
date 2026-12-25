/**
 * @see https://orm.drizzle.team/docs/operators#inarray
 */
import { and, inArray, ne } from "drizzle-orm";
import type { Transaction } from "../db/client";
import type { bookmarks, folders } from "../db/schema";

/** Number of items in one database query. */
const CHUNK_SIZE = 1000;

/** Splits a list into parts for separate queries. */
export function chunks<T>(items: T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / CHUNK_SIZE) }, (_, i) =>
    items.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE),
  );
}

/** Returns the identifiers from the list that belong to items of other users. */
export async function findForeignIds(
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
