import type { Bookmark, Contents, Folder, User } from "@/lib/types";

/** Longest address of a bookmark. */
const MAX_URL_LENGTH = 8192;

/** Longest title of a bookmark. */
const MAX_TITLE_LENGTH = 1000;

/** Longest name of a folder. */
const MAX_NAME_LENGTH = 200;

/** Largest number of replaced versions of an item. */
const MAX_SENT = 100;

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

/** What this device knows about an item that it has changed or deleted. */
export interface Origin<T> {
  /** Item after the last exchange, or null for an item that was added on this device. */
  base: T | null;
  /** Identifier of the current version. */
  version: string;
  /** Versions that this device has replaced since the last exchange. */
  sent: { id: string; item: T }[];
  /** Tells whether the user has deleted the item and returned it. */
  isReturned: boolean;
}

/** Data that the browser keeps on the device. */
export interface LocalData extends Contents {
  /** Items that were added or edited after the last exchange with the service. */
  changed: Set<string>;
  deletedFolders: Set<string>;
  deletedBookmarks: Set<string>;
  /** Origins of the changed and deleted items by their identifiers. */
  folderOrigins: Map<string, Origin<Folder>>;
  bookmarkOrigins: Map<string, Origin<Bookmark>>;
  /** User with whose account the data is exchanged. */
  user: User | null;
  /** Time of the last exchange in milliseconds. */
  syncedAt: number | null;
  /** Identifier of the latest change. */
  revision: string;
  /** Revision of the library of the service that this data is a copy of. */
  libraryRevision: string | null;
}

/** Answer of the service. It has no contents if the device has sent the revision of the same library. */
export type SyncAnswer = { revision: string } & (
  (Contents & { isUnchanged?: undefined }) | { isUnchanged: true }
);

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
  folderOrigins: new Map(),
  bookmarkOrigins: new Map(),
  user: null,
  syncedAt: null,
  revision: "",
  libraryRevision: null,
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

/** Tells whether a list has an item with the same values. */
function hasSame<T extends { id: string }>(items: T[], item: T): boolean {
  const current = items.find(({ id }) => id === item.id);
  const fields = Object.keys(item) as (keyof T)[];
  return (
    current !== undefined &&
    fields.every((field) => current[field] === item[field])
  );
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
 * - rejects an address outside the web and a new address that is saved already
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
  const isSaved = (item: Bookmark) => item.url === url;
  const isKept = data.bookmarks.some((item) => item.id === id && isSaved(item));
  if (!isKept && data.bookmarks.some(isSaved)) {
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

/** Marks an item that the user has returned, so that the service adds it again. */
function markReturned<T extends { id: string }>(
  origins: Map<string, Origin<T>>,
  item: T | undefined,
): Map<string, Origin<T>> {
  if (!item) {
    return origins;
  }
  const { base, sent } = origins.get(item.id) ?? { base: null, sent: [] };
  const version = crypto.randomUUID();
  return new Map([
    ...origins,
    [item.id, { base, version, sent, isReturned: true }],
  ]);
}

/**
 * Returns a deleted item and moves its contents back.
 *
 * - keeps the deleted item if the service has returned it
 * - moves only the contents that are still where the deletion has put them
 */
export function restore(
  data: LocalData,
  id: string,
  items: Contents,
): LocalData {
  const hasFolder = data.folders.some((item) => item.id === id);
  const hasBookmark = data.bookmarks.some((item) => item.id === id);
  const folder = items.folders.find((item) => item.id === id);
  const bookmark = items.bookmarks.find((item) => item.id === id);
  const lostFolder = hasFolder ? undefined : folder;
  const lostBookmark = hasBookmark ? undefined : bookmark;
  const inside = new Set(
    [...items.folders, ...items.bookmarks]
      .map((item) => item.id)
      .filter((item) => item !== id),
  );
  const isRaised = (item: string, place: string | null) =>
    inside.has(item) && place === folder?.parentId;
  const folders = data.folders.map((item) =>
    isRaised(item.id, item.parentId) ? { ...item, parentId: id } : item,
  );
  const bookmarks = data.bookmarks.map((item) =>
    isRaised(item.id, item.folderId) ? { ...item, folderId: id } : item,
  );
  const known = new Set<Folder | Bookmark>([
    ...data.folders,
    ...data.bookmarks,
  ]);
  const moved = [
    ...folders.filter((item) => !known.has(item)),
    ...bookmarks.filter((item) => !known.has(item)),
  ].map((item) => item.id);
  const returned = [lostFolder, lostBookmark].flatMap((item) => item ?? []);
  return {
    ...data,
    folders: lostFolder ? [...folders, lostFolder] : folders,
    bookmarks: lostBookmark ? [...bookmarks, lostBookmark] : bookmarks,
    changed: include(data.changed, [
      ...moved,
      ...returned.map((item) => item.id),
    ]),
    deletedFolders: exclude(data.deletedFolders, [id]),
    deletedBookmarks: exclude(data.deletedBookmarks, [id]),
    folderOrigins: markReturned(data.folderOrigins, lostFolder),
    bookmarkOrigins: markReturned(data.bookmarkOrigins, lostBookmark),
  };
}

/**
 * Connects the data to the account of the signed-in user.
 *
 * - erases the data of another user
 * - keeps the data that was added without an account
 * - adds the items of the first screen that have no local changes
 * - forgets the revision of the library if one of them differs from the local copy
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
  const folders = contents.folders.filter(isNew);
  const bookmarks = contents.bookmarks.filter(isNew);
  const isCopy =
    folders.every((item) => hasSame(own.folders, item)) &&
    bookmarks.every((item) => hasSame(own.bookmarks, item));
  return {
    ...own,
    user,
    folders: folders.reduce(put, own.folders),
    bookmarks: bookmarks.reduce(put, own.bookmarks),
    libraryRevision: isCopy ? own.libraryRevision : null,
  };
}

/**
 * Adds the previous versions of the changed items of one kind to their origins.
 *
 * - keeps the version of the last exchange when an item changes for the first time
 * - then keeps each version that a change replaces
 */
function addVersions<T extends { id: string }>(
  origins: Map<string, Origin<T>>,
  before: T[],
  after: T[],
  { changed, deletedFolders, deletedBookmarks }: LocalData,
  pending: Set<string>,
): Map<string, Origin<T>> {
  const next = new Map(origins);
  const items = new Map(after.map((item) => [item.id, item]));
  const previous = new Map(before.map((item) => [item.id, item]));
  for (const id of new Set([...previous.keys(), ...items.keys()])) {
    const item = previous.get(id);
    const origin = origins.get(id);
    const isReplaced = item !== undefined && item !== items.get(id);
    const wasPending =
      changed.has(id) || deletedFolders.has(id) || deletedBookmarks.has(id);
    const version = crypto.randomUUID();
    if (origin && isReplaced) {
      const sent = [...origin.sent, { id: origin.version, item }];
      next.set(id, { ...origin, version, sent: sent.slice(-MAX_SENT) });
    } else if (!origin && !wasPending && (isReplaced || pending.has(id))) {
      const base = item ?? null;
      next.set(id, { base, version, sent: [], isReturned: false });
    }
  }
  return next;
}

/** Adds the previous versions of the folders and the bookmarks to a change. */
export function recordOrigins(before: LocalData, after: LocalData): LocalData {
  const { changed } = after;
  return {
    ...after,
    folderOrigins: addVersions(
      after.folderOrigins,
      before.folders,
      after.folders,
      before,
      changed,
    ),
    bookmarkOrigins: addVersions(
      after.bookmarkOrigins,
      before.bookmarks,
      after.bookmarks,
      before,
      changed,
    ),
  };
}

/** Returns the revision of the library if the data is its exact copy. */
function knownRevision(data: LocalData): string | undefined {
  return hasChanges(data) ? undefined : (data.libraryRevision ?? undefined);
}

/** Lists the origins with the identifiers of their items. */
function listOrigins<T>(origins: Map<string, Origin<T>>) {
  return [...origins].map(([id, origin]) => ({ id, ...origin }));
}

/** Builds the request that sends the changes to the service. */
export function describeChanges(data: LocalData) {
  const isChanged = ({ id }: { id: string }) => data.changed.has(id);
  return {
    userId: data.user?.id,
    revision: knownRevision(data),
    folders: data.folders.filter(isChanged),
    bookmarks: data.bookmarks.filter(isChanged),
    deletedFolders: [...data.deletedFolders],
    deletedBookmarks: [...data.deletedBookmarks],
    folderOrigins: listOrigins(data.folderOrigins),
    bookmarkOrigins: listOrigins(data.bookmarkOrigins),
  };
}

/**
 * Applies the answer of the service.
 *
 * - keeps the data if it has changed since the request
 * - keeps the contents if the library of the service is the same
 * - otherwise replaces the data with the answer
 */
export function acceptAnswer(
  data: LocalData,
  answer: SyncAnswer,
  sent: LocalData,
): LocalData {
  if (data.revision !== sent.revision) {
    return data;
  }
  const syncedAt = Date.now();
  if (answer.isUnchanged) {
    if (knownRevision(sent) !== answer.revision) {
      throw new Error("The service has left out a library that is not known");
    }
    return { ...data, syncedAt };
  }
  const { folders, bookmarks, revision: libraryRevision } = answer;
  const { user } = sent;
  return { ...EMPTY_DATA, folders, bookmarks, user, syncedAt, libraryRevision };
}
