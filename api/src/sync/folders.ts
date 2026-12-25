/**
 * @see https://orm.drizzle.team/docs/insert
 * @see https://orm.drizzle.team/docs/update
 */
import { eq } from "drizzle-orm";
import type { Transaction } from "../db/client";
import { folders } from "../db/schema";
import { folderFields, removeFolder } from "../routes/folders";
import { isUntouched, merge } from "./merge";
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

/** Converts the name of a folder to the form in which it is saved. */
function cleanName(name: string): string {
  return name.trim().slice(0, MAX_NAME_LENGTH) || "?";
}

/**
 * Saves the changed folders of a device.
 *
 * - leaves out a folder that was deleted elsewhere and was only moved out of a deleted folder here
 * - adds the new folders, each one after its parent
 * - uses an existing folder with the same name and parent in place of a new one
 * - renames and moves the known folders, except for a move that makes a cycle
 * - adds a separate folder for a name if the folder was renamed elsewhere too
 * - returns a function that finds the saved folder for an identifier of the device
 */
export async function saveFolders(
  tx: Transaction,
  userId: string,
  changes: FolderChanges,
): Promise<ResolveFolder> {
  const { deletedIds, origins } = changes;
  const rows = await tx
    .select(folderFields)
    .from(folders)
    .where(eq(folders.userId, userId));
  const saved = new Map(rows.map((folder) => [folder.id, folder]));
  const reusable = rows.filter(({ id }) => !deletedIds.has(id));
  const known = changes.folders.filter(({ id }) => saved.has(id));

  /** Tells whether the user of the device has added or changed a folder. */
  const isEdited = ({ id, name, parentId }: FolderChange) => {
    const base = origins.get(id)?.base;
    return (
      !base || base.name !== name || isMoved(parentId, base.parentId, changes)
    );
  };

  const added = new Map(
    changes.folders
      .filter((item) => !saved.has(item.id) && isEdited(item))
      .map((item) => [item.id, item]),
  );
  const copyIds = [...origins.values()].map(({ copyId }) => copyId);
  const foreign = await findForeignIds(tx, folders, userId, [
    ...added.keys(),
    ...copyIds,
  ]);
  const savedIds = new Map<string, string | null>();

  /** Returns the saved folder for an identifier of the device. */
  const resolve = (id: string | null): string | null =>
    id && (savedIds.get(id) ?? (saved.has(id) ? id : null));

  /** Finds a saved folder by its name and parent, or adds it. */
  const insert = async (
    newId: string,
    { name, parentId }: FolderValues,
  ): Promise<string> => {
    const same = reusable.find(
      (folder) => folder.parentId === parentId && folder.name === name,
    );
    if (same) {
      return same.id;
    }
    const id = foreign.has(newId) ? crypto.randomUUID() : newId;
    await tx.insert(folders).values({ id, userId, parentId, name });
    saved.set(id, { id, parentId, name });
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
      const name = cleanName(change.name);
      savedIds.set(change.id, await insert(change.id, { name, parentId }));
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

  /** Replaces the name and the parent of a saved folder. */
  const update = async (id: string, { name, parentId }: FolderValues) => {
    const folder = saved.get(id);
    if (folder) {
      folder.name = name;
      if (!isInside(parentId, id)) {
        folder.parentId = parentId;
      }
      await tx
        .update(folders)
        .set({ name, parentId: folder.parentId })
        .where(eq(folders.id, id));
    }
  };

  for (const change of added.values()) {
    await add(change);
  }
  for (const change of known) {
    const folder = saved.get(change.id);
    if (folder) {
      const origin = origins.get(change.id);
      const { place: parentId } = comparePlaces(
        change,
        folder.parentId,
        origin,
        (item) => item.parentId,
        changes,
        resolve,
      );
      const name = cleanName(change.name);
      const { item, hasConflict } = merge(
        { name: folder.name },
        { name },
        origin && {
          base: origin.base && { name: cleanName(origin.base.name) },
          sent: origin.sent.map((version) => ({
            name: cleanName(version.name),
          })),
          copyId: origin.copyId,
        },
      );
      await update(change.id, { ...item, parentId });
      if (hasConflict && origin) {
        const copy = { name, parentId: folder.parentId };
        if (saved.has(origin.copyId)) {
          await update(origin.copyId, copy);
        } else {
          await insert(origin.copyId, copy);
        }
      }
    }
  }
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
  const rows = await tx
    .select(folderFields)
    .from(folders)
    .where(eq(folders.userId, userId));
  const deleted = rows.filter(({ id, name, parentId }) => {
    const origin = changes.origins.get(id);
    if (!changes.deletedIds.has(id) || !origin) {
      return changes.deletedIds.has(id);
    }
    const places = comparePlaces(
      origin.base ?? { id, name, parentId },
      parentId,
      origin,
      (item) => item.parentId,
      changes,
      resolve,
    );
    return isUntouched(
      { name, parentId },
      {
        base: origin.base && {
          name: cleanName(origin.base.name),
          parentId: places.base,
        },
        sent: origin.sent.map((version, index) => ({
          name: cleanName(version.name),
          parentId: places.sent[index] ?? null,
        })),
        copyId: origin.copyId,
      },
    );
  });
  for (const { id } of deleted) {
    await removeFolder(tx, userId, id);
  }
}
