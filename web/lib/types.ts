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
  createdAt: string;
}

/** Part of the bookmark list. */
export interface BookmarkPage {
  items: Bookmark[];
  hasMore: boolean;
}

/** Selected section: all bookmarks, bookmarks outside folders, or the identifier of a folder. */
export type Section = "all" | "none" | (string & {});

/** Name and email of the signed-in user. */
export interface Account {
  name: string | null;
  email: string | null;
}
