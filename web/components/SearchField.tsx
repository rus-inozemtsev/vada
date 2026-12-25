"use client";

import { Icon } from "@/components/Icon";
import { Keys } from "@/components/Keys";
import { searchText } from "@/lib/state";
import { useStore } from "@/lib/store";

/** Styles of the field in the side panel. */
const QUIET =
  "h-control px-2 hover:bg-hover has-focus:bg-selected has-focus:text-foreground";

/** Styles of the field in the header of a narrow screen. */
const BORDERED = "h-control border border-field bg-surface px-3";

/** Properties of the field. */
interface SearchFieldProps {
  label: string;
  /** Tells whether the field has a border and has no name of its key. */
  hasBorder?: boolean;
}

/** Field with the text of the search. */
export function SearchField({ label, hasBorder = false }: SearchFieldProps) {
  return (
    <label
      className={`flex min-w-0 flex-1 cursor-text items-center gap-2.5 rounded-control text-muted has-focus-visible:ring-3 has-focus-visible:ring-foreground/30 has-focus-visible:ring-inset pointer-coarse:h-touch ${hasBorder ? BORDERED : QUIET}`}
    >
      <Icon name="search" />
      <input
        type="search"
        data-search
        tabIndex={0}
        aria-keyshortcuts="/"
        value={useStore(searchText)}
        onChange={(event) => searchText.set(event.target.value)}
        placeholder={label}
        aria-label={label}
        maxLength={200}
        className="peer w-full min-w-0 text-ellipsis text-foreground outline-none placeholder:text-muted pointer-coarse:text-base [&::-webkit-search-cancel-button]:grayscale"
      />
      {!hasBorder && (
        <Keys className="ui-key peer-focus:hidden peer-[:not(:placeholder-shown)]:hidden pointer-coarse:hidden">
          /
        </Keys>
      )}
    </label>
  );
}
