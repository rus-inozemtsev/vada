"use client";

import { IconButton } from "@/components/IconButton";
import { runChange } from "@/lib/actions";
import { useContents } from "@/lib/library";
import type { ManagerMessages } from "@/lib/manager-messages";
import { removeFolder } from "@/lib/removal";
import { findFolder, useSection } from "@/lib/section";
import { openForm, searchText } from "@/lib/state";
import { useStore } from "@/lib/store";
import type { Contents, Section } from "@/lib/types";

/** Properties of the heading. */
interface SectionHeadingProps {
  initial: Contents | null;
  initialSection: Section;
  texts: Pick<
    ManagerMessages,
    "all" | "edit" | "found" | "noFolder" | "remove"
  >;
}

/** Name of the open section with the actions of its folder, or the title of the found bookmarks. */
export function SectionHeading({
  initial,
  initialSection,
  texts,
}: SectionHeadingProps) {
  const contents = useContents(initial);
  const section = useSection(initialSection, contents);
  const folder = findFolder(contents, section);
  const isSearch = useStore(searchText).trim() !== "";
  const name =
    folder?.name ?? (section === "none" ? texts.noFolder : texts.all);
  return (
    <>
      <h1 className="min-w-0 truncate text-sm font-medium tracking-normal phone:text-xl phone:font-semibold phone:tracking-tight">
        {isSearch ? texts.found : name}
      </h1>
      {folder && !isSearch && (
        <div className="flex phone:ml-auto">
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
    </>
  );
}
