/**
 * @see https://swr.vercel.app/docs/pagination#useswrinfinite
 */
import useSWRInfinite from "swr/infinite";
import { load } from "@/lib/api";
import type { BookmarkPage, Section } from "@/lib/types";

/**
 * Loads the bookmarks of a section, or the results of a search in all bookmarks.
 *
 * - builds the address of each page from the number of loaded bookmarks
 * - returns the loaded bookmarks and the actions with the list
 */
export function useBookmarks(section: Section, query: string) {
  const { data, error, isLoading, isValidating, setSize, mutate } =
    useSWRInfinite<BookmarkPage>(
      (index: number, previous: BookmarkPage | null) => {
        if (previous && !previous.hasMore) {
          return null;
        }
        const params = new URLSearchParams();
        if (query) {
          params.set("q", query);
        } else if (section !== "all") {
          params.set("folder", section);
        }
        if (previous) {
          params.set("offset", String(index * previous.items.length));
        }
        return `/api/bookmarks?${params}`;
      },
      load,
      { revalidateAll: true },
    );
  return {
    bookmarks: data?.flatMap(({ items }) => items) ?? [],
    hasMore: data?.at(-1)?.hasMore ?? false,
    hasError: Boolean(error),
    isLoading,
    isValidating,
    showMore: () => setSize((size) => size + 1),
    refresh: () => mutate(),
  };
}
