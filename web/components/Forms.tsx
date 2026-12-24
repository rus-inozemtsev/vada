"use client";

import { useEffect } from "react";
import { BookmarkDialog } from "@/components/BookmarkDialog";
import { FolderDialog } from "@/components/FolderDialog";
import {
  type BookmarkValues,
  type FolderValues,
  saveBookmark,
  saveFolder,
} from "@/lib/changes";
import { useContents } from "@/lib/library";
import type { Messages } from "@/lib/messages";
import { currentSection, findFolder, openSection } from "@/lib/section";
import { readDraft } from "@/lib/share";
import { openForm } from "@/lib/state";
import { useStore } from "@/lib/store";
import { saveChange } from "@/lib/sync";
import type { Bookmark, Contents, Folder } from "@/lib/types";

/** Texts of the forms. */
export type FormTexts = Pick<
  Messages["manager"],
  | "addBookmark"
  | "address"
  | "cancel"
  | "edit"
  | "exists"
  | "failed"
  | "folder"
  | "invalidUrl"
  | "name"
  | "newFolder"
  | "noFolder"
  | "parent"
  | "save"
  | "topLevel"
>;

/** Properties of the forms. */
interface FormsProps {
  initial: Contents | null;
  texts: FormTexts;
}

/** Adds a bookmark or changes an existing one. */
function storeBookmark(values: BookmarkValues, bookmark?: Bookmark) {
  const { id, createdAt } = bookmark ?? {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };
  return saveChange((data) => saveBookmark(data, values, { id, createdAt }));
}

/** Adds a folder and opens it, or changes an existing one. */
async function storeFolder(values: FolderValues, folder?: Folder) {
  const id = folder?.id ?? crypto.randomUUID();
  await saveChange((data) => saveFolder(data, values, id));
  if (!folder) {
    openSection(id);
  }
}

/** Opens the form of a new bookmark if the address of the page asks for it. */
function openDraft(): void {
  const { search, pathname } = window.location;
  const draft = readDraft(search);
  if (draft) {
    window.history.replaceState(null, "", pathname);
    openForm.set({ kind: "bookmark", draft });
  }
}

/** Form of a bookmark or a folder that is open now. */
export function Forms({ initial, texts }: FormsProps) {
  const contents = useContents(initial);
  const form = useStore(openForm);
  const folders = contents?.folders ?? [];

  useEffect(openDraft, []);

  if (!form) {
    return null;
  }
  const folderId = findFolder(contents, currentSection())?.id ?? null;
  const close = () => openForm.set(null);
  return form.kind === "bookmark" ? (
    <BookmarkDialog
      texts={texts}
      folders={folders}
      bookmark={form.bookmark}
      draft={form.draft}
      folderId={folderId}
      onSave={(values) => storeBookmark(values, form.bookmark)}
      onClose={close}
    />
  ) : (
    <FolderDialog
      texts={texts}
      folders={folders}
      folder={form.folder}
      parentId={folderId}
      onSave={(values) => storeFolder(values, form.folder)}
      onClose={close}
    />
  );
}
