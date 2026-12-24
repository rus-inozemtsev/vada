"use client";

import { FolderTree } from "@/components/FolderTree";
import { IconButton } from "@/components/IconButton";
import { SectionButton } from "@/components/SectionButton";
import { runAction, runChange } from "@/lib/actions";
import { saveBookmark, saveFolder } from "@/lib/changes";
import type { DroppedItem } from "@/lib/drag";
import { useContents } from "@/lib/library";
import { findFolder, openSection, useSection } from "@/lib/section";
import { searchText } from "@/lib/state";
import { useStore } from "@/lib/store";
import { saveChange } from "@/lib/sync";
import { QUIET_BUTTON } from "@/lib/styles";
import type { Contents, Section } from "@/lib/types";

/** Properties of the list of the sections. */
interface SectionsProps {
  initial: Contents | null;
  initialSection: Section;
  texts: {
    all: string;
    noFolder: string;
    folders: string;
    newFolder: string;
    subfolder: string;
  };
}

/** Moves a dropped bookmark or folder to a folder. */
function moveItem({ kind, id }: DroppedItem, folderId: string | null): void {
  void runChange(() =>
    saveChange((data) => {
      if (kind === "bookmark") {
        const bookmark = data.bookmarks.find((item) => item.id === id);
        return bookmark
          ? saveBookmark(data, { ...bookmark, folderId }, bookmark)
          : data;
      }
      const folder = data.folders.find((item) => item.id === id);
      return folder && id !== folderId
        ? saveFolder(data, { name: folder.name, parentId: folderId }, id)
        : data;
    }),
  );
}

/** Sections of the bookmark manager with the folder tree and the numbers of bookmarks. */
export function Sections({ initial, initialSection, texts }: SectionsProps) {
  const contents = useContents(initial);
  const section = useSection(initialSection, contents);
  const current = useStore(searchText).trim() ? "" : section;
  const folders = (contents?.folders ?? []).toSorted((a, b) =>
    a.name.localeCompare(b.name, "en"),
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
          onDropItem={(item) => moveItem(item, null)}
        />
      </div>
      <div className="mt-5 mb-1 flex items-center justify-between pl-2">
        <h2 className="text-xs font-semibold tracking-normal text-muted">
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
        onDropItem={moveItem}
      />
      {contents && folders.length === 0 && (
        <button
          type="button"
          onClick={() => runAction("addFolder")}
          className={`self-start ${QUIET_BUTTON}`}
        >
          {texts.newFolder}
        </button>
      )}
    </>
  );
}
