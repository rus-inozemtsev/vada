/** Folder of bookmarks. */
export interface Folder {
  id: string;
  parentId: string | null;
  name: string;
}

/** Saved address of a page. */
export interface Bookmark {
  id: string;
  folderId: string | null;
  url: string;
  title: string;
  /** Time of the addition in milliseconds. */
  createdAt: number;
}

/** Folders and bookmarks. */
export interface Contents {
  folders: Folder[];
  bookmarks: Bookmark[];
}

/** Selected section: all bookmarks, bookmarks outside folders, or the identifier of a folder. */
export type Section = "all" | "none" | (string & {});

/** Signed-in user. */
export interface User {
  id: string;
  name: string | null;
  email: string | null;
}

/** Data of a signed-in visitor for the first screen. */
export interface Session {
  user: User;
  contents: Contents;
}
