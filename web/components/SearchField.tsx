"use client";

import { searchText } from "@/lib/state";
import { useStore } from "@/lib/store";
import { FIELD } from "@/lib/styles";

/** Field with the text of the search. */
export function SearchField({ label }: { label: string }) {
  return (
    <input
      type="search"
      data-search
      aria-keyshortcuts="/"
      value={useStore(searchText)}
      onChange={(event) => searchText.set(event.target.value)}
      placeholder={label}
      aria-label={label}
      maxLength={200}
      className={`peer pl-9 ${FIELD}`}
    />
  );
}
