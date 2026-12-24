import type { Bookmark, Contents, Folder, User } from "@/lib/types";

/** Longest address of a bookmark. */
const MAX_URL_LENGTH = 8192;

/** Longest title of a bookmark. */
const MAX_TITLE_LENGTH = 1000;

/** Longest name of a folder. */
const MAX_NAME_LENGTH = 200;

/** Schemes of the addresses that can be saved. */
const PROTOCOLS = ["http:", "https:"];

/** Reason why a change is not allowed. */
export type ChangeCode =
  "invalid_url" | "bookmark_exists" | "not_written" | "rejected";

/** Error of a change that is not allowed. */
export class ChangeError extends Error {
  readonly code: ChangeCode;

  constructor(code: ChangeCode) {
    super(code);
    this.code = code;
  }
}

/** Data that the browser keeps on the device. */
export interface LocalData extends Contents {
  /** Items that were added or edited after the last exchange with the service. */
  changed: Set<string>;
  deletedFolders: Set<string>;
  deletedBookmarks: Set<string>;
  /** User with whose account the data is exchanged. */
  user: User | null;
  /** Time of the last exchange in milliseconds. */
  syncedAt: number | null;
  /** Identifier of the latest change. */
  revision: string;
}

/** Values of a bookmark that the user enters. */
export type BookmarkValues = Pick<Bookmark, "url" | "title" | "folderId">;

/** Values of a folder that the user enters. */
export type FolderValues = Pick<Folder, "name" | "parentId">;

/** Data of a browser without bookmarks. */
export const EMPTY_DATA: LocalData = {
  folders: [],
  bookmarks: [],
  changed: new Set(),
  deletedFolders: new Set(),
  deletedBookmarks: new Set(),
  user: null,
  syncedAt: null,
  revision: "",
};

/** Returns true if there are changes that the service has not received. */
export function hasChanges(data: LocalData): boolean {
  const { changed, deletedFolders, deletedBookmarks } = data;
  return changed.size + deletedFolders.size + deletedBookmarks.size > 0;
}

/** Puts an item in place of the one with the same identifier, or adds it. */
function put<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some(({ id }) => id === item.id)
    ? items.map((current) => (current.id === item.id ? item : current))
    : [...items, item];
}

/** Returns a copy of the set with the given values. */
function include(values: Set<string>, ids: string[]): Set<string> {
  return new Set([...values, ...ids]);
}

/** Returns a copy of the set without the given values. */
function exclude(values: Set<string>, ids: string[]): Set<string> {
  return new Set([...values].filter((id) => !ids.includes(id)));
}

/** Rejects a folder that does not exist. The top level always exists. */
function checkFolder({ folders }: Contents, id: string | null): void {
  if (id !== null && !folders.some((folder) => folder.id === id)) {
    throw new ChangeError("rejected");
  }
}

/** Checks whether a folder is the given one or is inside it. */
function isInside(
  folders: Folder[],
  id: string | null,
  ancestorId: string,
): boolean {
  const parents = new Map(folders.map((item) => [item.id, item.parentId]));
  const visited = new Set<string>();
  for (let next = id; next && !visited.has(next);) {
    if (next === ancestorId) {
      return true;
    }
    visited.add(next);
    next = parents.get(next) ?? null;
  }
  return false;
}

/**
 * Adds a bookmark or replaces the one with the same identifier.
 *
 * - converts the address to its canonical form
 * - rejects an address outside the web and an address that is saved already
 * - uses the address in place of an empty title
 */
export function saveBookmark(
  data: LocalData,
  { url: text, title, folderId }: BookmarkValues,
  { id, createdAt }: Pick<Bookmark, "id" | "createdAt">,
): LocalData {
  const parsed = URL.canParse(text.trim()) ? new URL(text.trim()) : null;
  const url = parsed?.href ?? "";
  if (
    !parsed ||
    !PROTOCOLS.includes(parsed.protocol) ||
    url.length > MAX_URL_LENGTH
  ) {
    throw new ChangeError("invalid_url");
  }
  if (data.bookmarks.some((item) => item.url === url && item.id !== id)) {
    throw new ChangeError("bookmark_exists");
  }
  checkFolder(data, folderId);
  return {
    ...data,
    bookmarks: put(data.bookmarks, {
      id,
      folderId,
      url,
      title: title.trim().slice(0, MAX_TITLE_LENGTH) || url,
      createdAt,
    }),
    changed: include(data.changed, [id]),
  };
}

/**
 * Adds a folder or replaces the one with the same identifier.
 *
 * - rejects an empty name
 * - rejects a parent that is inside the folder
 */
export function saveFolder(
  data: LocalData,
  { name: text, parentId }: FolderValues,
  id: string,
): LocalData {
  const name = text.trim().slice(0, MAX_NAME_LENGTH);
  checkFolder(data, parentId);
  if (!name || isInside(data.folders, parentId, id)) {
    throw new ChangeError("rejected");
  }
  return {
    ...data,
    folders: put(data.folders, { id, parentId, name }),
    changed: include(data.changed, [id]),
  };
}

/** Deletes a bookmark. */
export function deleteBookmark(data: LocalData, id: string): LocalData {
  return {
    ...data,
    bookmarks: data.bookmarks.filter((item) => item.id !== id),
    changed: exclude(data.changed, [id]),
    deletedBookmarks: include(data.deletedBookmarks, [id]),
  };
}

/** Selects a folder with the folders and the bookmarks that are directly inside it. */
export function selectFolder(data: Contents, id: string): Contents {
  return {
    folders: data.folders.filter(
      (item) => item.id === id || item.parentId === id,
    ),
    bookmarks: data.bookmarks.filter((item) => item.folderId === id),
  };
}

/** Deletes a folder and moves its contents one level up. */
export function deleteFolder(data: LocalData, id: string): LocalData {
  const folder = data.folders.find((item) => item.id === id);
  if (!folder) {
    throw new ChangeError("rejected");
  }
  const { parentId } = folder;
  const inside = selectFolder(data, id);
  const moved = [...inside.folders, ...inside.bookmarks].map((item) => item.id);
  return {
    ...data,
    folders: data.folders
      .filter((item) => item.id !== id)
      .map((item) => (item.parentId === id ? { ...item, parentId } : item)),
    bookmarks: data.bookmarks.map((item) =>
      item.folderId === id ? { ...item, folderId: parentId } : item,
    ),
    changed: exclude(include(data.changed, moved), [id]),
    deletedFolders: include(data.deletedFolders, [id]),
  };
}

/** Returns deleted or moved items to their previous state. */
export function restore(data: LocalData, items: Contents): LocalData {
  const ids = [...items.folders, ...items.bookmarks].map(({ id }) => id);
  return {
    ...data,
    folders: items.folders.reduce(put, data.folders),
    bookmarks: items.bookmarks.reduce(put, data.bookmarks),
    changed: include(data.changed, ids),
    deletedFolders: exclude(data.deletedFolders, ids),
    deletedBookmarks: exclude(data.deletedBookmarks, ids),
  };
}

/**
 * Connects the data to the account of the signed-in user.
 *
 * - erases the data of another user
 * - keeps the data that was added without an account
 * - adds the items of the first screen that have no local changes
 */
export function connectAccount(
  data: LocalData,
  user: User,
  contents: Contents,
): LocalData {
  const own = data.user && data.user.id !== user.id ? EMPTY_DATA : data;
  const isNew = ({ id }: { id: string }) =>
    !own.changed.has(id) &&
    !own.deletedFolders.has(id) &&
    !own.deletedBookmarks.has(id);
  return {
    ...own,
    user,
    folders: contents.folders.filter(isNew).reduce(put, own.folders),
    bookmarks: contents.bookmarks.filter(isNew).reduce(put, own.bookmarks),
  };
}

/** Builds the request that sends the changes to the service. */
export function describeChanges(data: LocalData) {
  const isChanged = ({ id }: { id: string }) => data.changed.has(id);
  return {
    userId: data.user?.id,
    folders: data.folders.filter(isChanged),
    bookmarks: data.bookmarks.filter(isChanged),
    deletedFolders: [...data.deletedFolders],
    deletedBookmarks: [...data.deletedBookmarks],
  };
}

/** Replaces the data with the answer of the service if nothing has changed since the request. */
export function acceptAnswer(
  data: LocalData,
  { folders, bookmarks }: Contents,
  { revision, user }: LocalData,
): LocalData {
  return data.revision === revision
    ? { ...EMPTY_DATA, folders, bookmarks, user, syncedAt: Date.now() }
    : data;
}
