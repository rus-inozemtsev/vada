import { createStore } from "@/lib/store";
import type { Bookmark, Folder } from "@/lib/types";

/** Values of a new bookmark that came from outside the form. */
export interface Draft {
  url: string;
  title: string;
}

/** Open form. */
export type Form =
  | { kind: "bookmark"; bookmark?: Bookmark; draft?: Draft }
  | { kind: "folder"; folder?: Folder };

/** Form that is open now. */
export const openForm = createStore<Form | null>(null);

/** Text of the search field. */
export const searchText = createStore("");

/** Code of the error of the latest change outside a form. */
export const changeError = createStore<string | null>(null);
