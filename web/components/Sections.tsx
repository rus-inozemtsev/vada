"use client";

import { FolderTree } from "@/components/FolderTree";
import { IconButton } from "@/components/IconButton";
import { SectionButton } from "@/components/SectionButton";
import { runAction, runChange } from "@/lib/actions";
import type { DroppedItem } from "@/lib/drag";
import { useContents } from "@/lib/library";
import type { Locale } from "@/lib/locales";
import { moveItem } from "@/lib/operations";
import { findFolder, openSection, useSection } from "@/lib/section";
import { searchText } from "@/lib/state";
import { useStore } from "@/lib/store";
import type { Contents, Section } from "@/lib/types";

/** Properties of the list of the sections. */
interface SectionsProps {
  initial: Contents | null;
  initialSection: Section;
  /** Language of the order of the folders. */
  locale?: Locale;
  texts: {
    all: string;
    noFolder: string;
    folders: string;
    newFolder: string;
    subfolder: string;
  };
}

/** Moves a dropped item to a folder and shows the error if there is one. */
function dropItem(item: DroppedItem, folderId: string | null): void {
  void runChange(() => moveItem(item, folderId));
}

/** Sections of the bookmark manager with the folder tree and the numbers of bookmarks. */
export function Sections({
  initial,
  initialSection,
  locale = "en",
  texts,
}: SectionsProps) {
  const contents = useContents(initial);
  const section = useSection(initialSection, contents);
  const current = useStore(searchText).trim() ? "" : section;
  const folders = (contents?.folders ?? []).toSorted((a, b) =>
    a.name.localeCompare(b.name, locale),
  );
  const counts = new Map<string, number>();
  if (contents !== initial) {
    for (const { folderId } of contents?.bookmarks ?? []) {
      const key = folderId ?? "none";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    counts.set("all", contents?.bookmarks.length ?? 0);
  }

  return (
    <>
      <div className="flex flex-col gap-px">
        <SectionButton
          section="all"
          icon="all"
          label={texts.all}
          count={counts.get("all")}
          isCurrent={current === "all"}
          onSelect={() => openSection("all")}
        />
        <SectionButton
          section="none"
          icon="bookmark"
          label={texts.noFolder}
          count={counts.get("none")}
          isCurrent={current === "none"}
          onSelect={() => openSection("none")}
          onDropItem={(item) => dropItem(item, null)}
        />
      </div>
      <div className="mt-4 mb-1 flex items-center justify-between pr-1 pl-2">
        <h2 className="text-xs font-normal tracking-normal text-faint">
          {texts.folders}
        </h2>
        <IconButton
          icon="add"
          label={
            findFolder(contents, section) ? texts.subfolder : texts.newFolder
          }
          onClick={() => runAction("addFolder")}
        />
      </div>
      <FolderTree
        folders={folders}
        counts={counts}
        section={current}
        onSelect={openSection}
        onDropItem={dropItem}
      />
      {contents && folders.length === 0 && (
        <button
          type="button"
          tabIndex={0}
          onClick={() => runAction("addFolder")}
          className="ui-button ui-button-quiet self-start px-2"
        >
          {texts.newFolder}
        </button>
      )}
    </>
  );
}
