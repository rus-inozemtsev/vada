/**
 * @see https://orm.drizzle.team/docs/insert
 * @see https://orm.drizzle.team/docs/update
 */
import { eq } from "drizzle-orm";
import type { Transaction } from "../db/client";
import { folders } from "../db/schema";
import { folderFields, removeFolder } from "../routes/folders";
import {
  addVersion,
  findTarget,
  indexVersions,
  isSame,
  merge,
  type Origin,
} from "./merge";
import { comparePlaces, isMoved } from "./places";
import { findForeignIds } from "./queries";
import type {
  FolderChange,
  FolderChanges,
  FolderValues,
  ResolveFolder,
} from "./types";

/** Longest name of a folder. */
const MAX_NAME_LENGTH = 200;

/** New parent of a saved folder. */
type Move = Pick<FolderChange, "id" | "parentId">;

/** Converts the name of a folder to the form in which it is saved. */
function cleanName(name: string): string {
  return name.trim().slice(0, MAX_NAME_LENGTH).trim() || "?";
}

/** Reads the folders of a user with the versions that they have received. */
function loadFolders(tx: Transaction, userId: string) {
  return tx
    .select({ ...folderFields, versions: folders.versions })
    .from(folders)
    .where(eq(folders.userId, userId));
}

/**
 * Saves the changed folders of a device.
 *
 * - leaves out the versions that were received before
 * - leaves out a folder that was deleted elsewhere and was only moved out of a deleted folder here
 * - adds the new folders, each one after its parent
 * - uses an unchanged folder with the same name and parent in place of a new one
 * - renames the known folders, and adds a separate folder if one was renamed elsewhere too
 * - moves the known folders, except for a move that makes a cycle
 * - returns a function that finds the saved folder for an identifier of the device
 */
export async function saveFolders(
  tx: Transaction,
  userId: string,
  changes: FolderChanges,
): Promise<ResolveFolder> {
  const { deletedIds, origins } = changes;
  const rows = await loadFolders(tx, userId);
  const saved = new Map(rows.map((folder) => [folder.id, folder]));
  const received = indexVersions(rows);
  const savedIds = new Map<string, string | null>();
  const added = new Map<string, FolderChange>();
  const known: {
    change: FolderChange;
    id: string;
    base: FolderChange | null;
  }[] = [];
  const moves: Move[] = [];

  /** Tells whether the user of the device has added, changed or returned a folder. */
  const isEdited = ({ id, name, parentId }: FolderChange) => {
    const origin = origins.get(id);
    const base = origin?.base;
    return (
      !base ||
      origin.isReturned ||
      base.name !== name ||
      isMoved(parentId, base.parentId, changes)
    );
  };

  for (const change of changes.folders) {
    const origin = origins.get(change.id);
    const receivedId = origin && received.get(origin.version);
    const { id, base } = findTarget(change.id, origin, received);
    if (receivedId) {
      savedIds.set(change.id, receivedId);
    } else if (saved.has(id)) {
      savedIds.set(change.id, id);
      known.push({ change, id, base });
    } else if (isEdited(change)) {
      added.set(change.id, change);
    }
  }
  const foreign = await findForeignIds(tx, folders, userId, [...added.keys()]);

  const changedIds = new Set(known.map(({ id }) => id));
  const reusable = rows.filter(
    ({ id }) => !deletedIds.has(id) && !changedIds.has(id),
  );

  /** Returns the saved folder for an identifier of the device. */
  const resolve = (id: string | null): string | null =>
    id && (savedIds.get(id) ?? (saved.has(id) ? id : null));

  /** Remembers the version that a saved folder has received. */
  const receive = async (id: string, origin?: Origin<FolderChange>) => {
    const folder = saved.get(id);
    if (folder && origin) {
      folder.versions = addVersion(folder.versions, origin);
      const { versions } = folder;
      await tx.update(folders).set({ versions }).where(eq(folders.id, id));
    }
  };

  /** Finds a saved folder by its name and parent, or adds it. */
  const insert = async (
    newId: string,
    { name, parentId }: FolderValues,
    origin?: Origin<FolderChange>,
  ): Promise<string> => {
    const same = reusable.find(
      (folder) => folder.parentId === parentId && folder.name === name,
    );
    if (same) {
      await receive(same.id, origin);
      return same.id;
    }
    const isTaken = foreign.has(newId) || saved.has(newId);
    const id = isTaken ? crypto.randomUUID() : newId;
    const versions = addVersion([], origin);
    await tx.insert(folders).values({ id, userId, parentId, name, versions });
    saved.set(id, { id, parentId, name, versions });
    return id;
  };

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
      const values = { name: cleanName(change.name), parentId };
      const id = await insert(change.id, values, origins.get(change.id));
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

  /** Moves the folders and tries the moves that make a cycle again after the others. */
  const applyMoves = async (all: Move[]) => {
    const blocked: Move[] = [];
    for (const move of all) {
      const folder = saved.get(move.id);
      if (isInside(move.parentId, move.id)) {
        blocked.push(move);
      } else if (folder && folder.parentId !== move.parentId) {
        folder.parentId = move.parentId;
        await tx
          .update(folders)
          .set({ parentId: move.parentId })
          .where(eq(folders.id, move.id));
      }
    }
    if (blocked.length > 0 && blocked.length < all.length) {
      await applyMoves(blocked);
    }
  };

  for (const change of added.values()) {
    await add(change);
  }
  for (const { change, id, base } of known) {
    const folder = saved.get(id);
    const origin = origins.get(change.id);
    if (folder) {
      const parentId =
        base && !isMoved(change.parentId, base.parentId, changes)
          ? folder.parentId
          : resolve(change.parentId);
      const name = cleanName(change.name);
      const { item, hasConflict } = merge(
        { name: cleanName(folder.name) },
        { name },
        base && { name: cleanName(base.name) },
      );
      moves.push({ id, parentId });
      if (hasConflict) {
        await insert(change.id, { name, parentId: folder.parentId }, origin);
      } else {
        folder.name = item.name;
        await tx
          .update(folders)
          .set({ name: item.name })
          .where(eq(folders.id, id));
        await receive(id, origin);
      }
    }
  }
  await applyMoves(moves);
  return resolve;
}

/**
 * Deletes the folders that were deleted on a device.
 *
 * - keeps a folder that was changed elsewhere
 * - keeps the contents of a deleted folder
 */
export async function deleteFolders(
  tx: Transaction,
  userId: string,
  changes: FolderChanges,
  resolve: ResolveFolder,
): Promise<void> {
  const rows = await loadFolders(tx, userId);
  const saved = new Map(rows.map((folder) => [folder.id, folder]));
  const received = indexVersions(rows);
  const deleted = [...changes.deletedIds].flatMap((id) => {
    const origin = changes.origins.get(id);
    if (!origin) {
      return saved.has(id) ? [id] : [];
    }
    const target = findTarget(id, origin, received);
    const folder = saved.get(target.id);
    if (!folder || !target.base || (!origin.base && target.id !== id)) {
      return [];
    }
    const { name, parentId } = target.base;
    const { base } = comparePlaces(
      parentId,
      parentId,
      folder.parentId,
      changes,
      resolve,
    );
    const isKnown = isSame(
      { name: cleanName(folder.name), parentId: folder.parentId },
      { name: cleanName(name), parentId: base },
    );
    return isKnown ? [folder.id] : [];
  });
  for (const id of deleted) {
    await removeFolder(tx, userId, id);
  }
}
