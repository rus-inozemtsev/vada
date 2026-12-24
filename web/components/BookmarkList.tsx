/**
 * @see https://react.dev/reference/react/useDeferredValue
 */
"use client";

import { type ReactNode, useDeferredValue, useState } from "react";
import { BookmarkRow } from "@/components/BookmarkRow";
import { runChange } from "@/lib/actions";
import { type ErrorTexts, errorText } from "@/lib/error-text";
import { library, useContents } from "@/lib/library";
import type { Locale } from "@/lib/locales";
import { removeBookmark } from "@/lib/removal";
import { selectBookmarks } from "@/lib/search";
import { findFolder, useSection } from "@/lib/section";
import { changeError, openForm, searchText } from "@/lib/state";
import { useStore } from "@/lib/store";
import { QUIET_BUTTON } from "@/lib/styles";
import type { Bookmark, Contents, Section } from "@/lib/types";

/** Number of bookmarks that are added to the list at once. */
const PAGE_SIZE = 200;

/** Properties of the rows. */
interface RowsProps {
  bookmarks: Bookmark[];
  /** Contents with the folders whose names the rows show. */
  contents: Contents | null;
  locale: Locale;
  texts: { edit: string; remove: string; more: string };
}

/** Rows of the bookmarks with a button that adds more of them. */
function Rows({ bookmarks, contents, locale, texts }: RowsProps) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  return (
    <>
      <ul className="mt-1 flex flex-col gap-px">
        {bookmarks.slice(0, limit).map((bookmark) => (
          <BookmarkRow
            key={bookmark.id}
            bookmark={bookmark}
            folderName={findFolder(contents, bookmark.folderId ?? "")?.name}
            locale={locale}
            texts={texts}
            onEdit={() => openForm.set({ kind: "bookmark", bookmark })}
            onRemove={() => void runChange(() => removeBookmark(bookmark))}
          />
        ))}
      </ul>
      {bookmarks.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(limit + PAGE_SIZE)}
          className={`mx-auto mt-3 ${QUIET_BUTTON}`}
        >
          {texts.more}
        </button>
      )}
    </>
  );
}

/** Properties of the list. */
interface BookmarkListProps {
  initial: Contents | null;
  initialSection: Section;
  locale: Locale;
  texts: RowsProps["texts"] & ErrorTexts;
  /** Messages in place of an empty list. */
  empty: { library: ReactNode; folder: ReactNode; search: ReactNode };
  /** Message under the bookmarks that are not in an account. */
  localNote: ReactNode;
}

/** Bookmarks of the open section, or the results of the search. */
export function BookmarkList({
  initial,
  initialSection,
  locale,
  texts,
  empty,
  localNote,
}: BookmarkListProps) {
  const contents = useContents(initial);
  const section = useSection(initialSection, contents);
  const query = useDeferredValue(useStore(searchText)).trim();
  const error = useStore(changeError);
  const isLocal = useStore(library)?.user === null;
  const bookmarks = selectBookmarks(contents?.bookmarks ?? [], section, query);
  const isWide = query !== "" || section === "all";
  const emptySection = section === "all" ? empty.library : empty.folder;

  return (
    <>
      {error && (
        <p role="alert" className="mx-3 my-2 text-danger">
          {errorText(texts, error)}
        </p>
      )}
      {bookmarks.length > 0 && (
        <Rows
          key={`${section} ${query}`}
          bookmarks={bookmarks}
          contents={isWide ? contents : null}
          locale={locale}
          texts={texts}
        />
      )}
      {contents &&
        bookmarks.length === 0 &&
        (query ? empty.search : emptySection)}
      {isLocal && bookmarks.length > 0 && !query && localNote}
    </>
  );
}
