import type { Origin } from "./merge";

/** Folder in a request of a device. */
export interface FolderChange {
  id: string;
  parentId: string | null;
  name: string;
}

/** Bookmark in a request of a device. */
export interface BookmarkChange {
  id: string;
  folderId: string | null;
  url: string;
  title: string;
  /** Time of the addition in milliseconds. */
  createdAt: number;
}

/** Fields of a folder that a user changes. */
export type FolderValues = Pick<FolderChange, "name" | "parentId">;

/** Fields of a bookmark that a user changes. */
export type BookmarkValues = Pick<BookmarkChange, "url" | "title" | "folderId">;

/** Origins of the items by their identifiers. */
export type Origins<T> = Map<string, Origin<T>>;

/** Finds the saved folder for an identifier of a device. */
export type ResolveFolder = (id: string | null) => string | null;

/** Changes of the folders on a device. */
export interface FolderChanges {
  folders: FolderChange[];
  deletedIds: Set<string>;
  origins: Origins<FolderChange>;
}

/** Changes of the bookmarks on a device. */
export interface BookmarkChanges {
  bookmarks: BookmarkChange[];
  deletedIds: string[];
  origins: Origins<BookmarkChange>;
}
