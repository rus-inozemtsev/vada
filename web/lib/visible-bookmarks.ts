/**
 * @see https://react.dev/reference/react/useDeferredValue
 */
import { useDeferredValue } from "react";
import { useContents } from "@/lib/library";
import { selectBookmarks } from "@/lib/search";
import { useSection } from "@/lib/section";
import { searchText } from "@/lib/state";
import { useStore } from "@/lib/store";
import type { Bookmark, Contents, Section } from "@/lib/types";

/** Bookmarks on the screen with the state that selects them. */
interface VisibleBookmarks {
  contents: Contents | null;
  section: Section;
  query: string;
  bookmarks: Bookmark[];
}

/** Returns the bookmarks of the open section, or the results of the search. */
export function useVisibleBookmarks(
  initial: Contents | null,
  initialSection: Section,
): VisibleBookmarks {
  const contents = useContents(initial);
  const section = useSection(initialSection, contents);
  const query = useDeferredValue(useStore(searchText)).trim();
  const bookmarks = selectBookmarks(contents?.bookmarks ?? [], section, query);
  return { contents, section, query, bookmarks };
}
