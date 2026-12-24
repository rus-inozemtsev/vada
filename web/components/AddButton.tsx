"use client";

import type { ReactNode } from "react";
import { ActionButton } from "@/components/ActionButton";
import type { Contents, Section } from "@/lib/types";
import { useVisibleBookmarks } from "@/lib/visible-bookmarks";

/** Properties of the button. */
interface AddButtonProps {
  initial: Contents | null;
  initialSection: Section;
  className?: string;
  children: ReactNode;
}

/** Button of a new bookmark in a bar. It is secondary while the empty section shows its own button. */
export function AddButton({
  initial,
  initialSection,
  className = "",
  children,
}: AddButtonProps) {
  const { contents, query, bookmarks } = useVisibleBookmarks(
    initial,
    initialSection,
  );
  const isEmpty = contents !== null && bookmarks.length === 0 && !query;
  return (
    <ActionButton
      action="addBookmark"
      className={`ui-button ${isEmpty ? "ui-button-secondary" : "ui-button-primary"} ${className}`}
    >
      {children}
    </ActionButton>
  );
}
