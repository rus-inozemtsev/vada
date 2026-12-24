"use client";

import { IconButton } from "@/components/IconButton";
import { runChange } from "@/lib/actions";
import { useContents } from "@/lib/library";
import { removeFolder } from "@/lib/removal";
import { findFolder, useSection } from "@/lib/section";
import { openForm, searchText } from "@/lib/state";
import { useStore } from "@/lib/store";
import type { Contents, Section } from "@/lib/types";

/** Properties of the heading. */
interface SectionHeadingProps {
  initial: Contents | null;
  initialSection: Section;
  texts: { all: string; noFolder: string; edit: string; remove: string };
}

/** Name of the open section with the actions of its folder. */
export function SectionHeading({
  initial,
  initialSection,
  texts,
}: SectionHeadingProps) {
  const contents = useContents(initial);
  const section = useSection(initialSection, contents);
  const folder = findFolder(contents, section);
  const isSearch = useStore(searchText).trim() !== "";
  return (
    <div
      className={`h-10 shrink-0 items-center px-3 ${isSearch ? "hidden" : "flex"}`}
    >
      <h1 className="min-w-0 truncate text-xl">
        {folder?.name ?? (section === "none" ? texts.noFolder : texts.all)}
      </h1>
      {folder && (
        <div className="ml-auto flex">
          <IconButton
            icon="edit"
            label={texts.edit}
            onClick={() => openForm.set({ kind: "folder", folder })}
          />
          <IconButton
            icon="remove"
            label={texts.remove}
            onClick={() => void runChange(() => removeFolder(folder))}
          />
        </div>
      )}
    </div>
  );
}
