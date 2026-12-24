"use client";

import { type ReactNode, useState } from "react";
import { BookmarkRow } from "@/components/BookmarkRow";
import { runChange } from "@/lib/actions";
import { type ErrorTexts, errorText } from "@/lib/error-text";
import type { Locale } from "@/lib/locales";
import { removeBookmark } from "@/lib/removal";
import { findFolder } from "@/lib/section";
import { changeError, openForm } from "@/lib/state";
import { useStore } from "@/lib/store";
import type { Bookmark, Contents, Section } from "@/lib/types";
import { useVisibleBookmarks } from "@/lib/visible-bookmarks";

/** Number of bookmarks that are added to the list at once. */
const PAGE_SIZE = 200;

/** Properties of the rows. */
interface RowsProps {
  bookmarks: Bookmark[];
  /** Contents with the folders whose names the rows show. */
  contents: Contents | null;
  locale: Locale;
  texts: { edit: string; remove: string; more: string };
  /** Opens a bookmark in place of the browser. */
  onOpen?: (bookmark: Bookmark) => void;
  /** Returns the buttons of a bookmark before the common ones. */
  renderActions?: (bookmark: Bookmark) => ReactNode;
}

/** Rows of the bookmarks with a button that adds more of them. */
function Rows({
  bookmarks,
  contents,
  locale,
  texts,
  onOpen,
  renderActions,
}: RowsProps) {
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
            onOpen={onOpen && (() => onOpen(bookmark))}
            onEdit={() => openForm.set({ kind: "bookmark", bookmark })}
            onRemove={() => void runChange(() => removeBookmark(bookmark))}
          >
            {renderActions?.(bookmark)}
          </BookmarkRow>
        ))}
      </ul>
      {bookmarks.length > limit && (
        <button
          type="button"
          tabIndex={0}
          onClick={() => setLimit(limit + PAGE_SIZE)}
          className="ui-button ui-button-quiet mx-auto mt-3"
        >
          {texts.more}
        </button>
      )}
    </>
  );
}

/** Properties of the list. */
interface BookmarkListProps extends Pick<
  RowsProps,
  "locale" | "onOpen" | "renderActions"
> {
  initial: Contents | null;
  initialSection: Section;
  texts: RowsProps["texts"] & ErrorTexts;
  /** Messages in place of an empty list. */
  empty: { library: ReactNode; folder: ReactNode; search: ReactNode };
  /** Message under the bookmarks. */
  note?: ReactNode;
}

/** Bookmarks of the open section, or the results of the search. */
export function BookmarkList({
  initial,
  initialSection,
  texts,
  empty,
  note,
  ...rows
}: BookmarkListProps) {
  const { contents, section, query, bookmarks } = useVisibleBookmarks(
    initial,
    initialSection,
  );
  const error = useStore(changeError);
  const isWide = query !== "" || section === "all";
  const emptySection = section === "all" ? empty.library : empty.folder;

  return (
    <>
      {error && (
        <p role="alert" className="ui-error mx-3 my-2">
          {errorText(texts, error)}
        </p>
      )}
      {bookmarks.length > 0 && (
        <Rows
          key={`${section} ${query}`}
          bookmarks={bookmarks}
          contents={isWide ? contents : null}
          texts={texts}
          {...rows}
        />
      )}
      {contents &&
        bookmarks.length === 0 &&
        (query ? empty.search : emptySection)}
      {bookmarks.length > 0 && !query && note}
    </>
  );
}
