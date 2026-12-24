"use client";

import { useEffect } from "react";
import { BookmarkDialog } from "@/components/BookmarkDialog";
import { FolderDialog } from "@/components/FolderDialog";
import type { FolderValues } from "@/lib/changes";
import type { ErrorTexts } from "@/lib/error-text";
import { useContents } from "@/lib/library";
import type { ManagerMessages } from "@/lib/manager-messages";
import { storeBookmark, storeFolder } from "@/lib/operations";
import { currentSection } from "@/lib/location";
import { findFolder, openSection } from "@/lib/section";
import { readDraft } from "@/lib/share";
import { openForm } from "@/lib/state";
import { useStore } from "@/lib/store";
import type { Contents, Folder } from "@/lib/types";

/** Texts of the forms. */
export type FormTexts = Pick<
  ManagerMessages,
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
> &
  ErrorTexts;

/** Properties of the forms. */
interface FormsProps {
  initial: Contents | null;
  texts: FormTexts;
}

/** Saves a folder and opens it if it is new. */
async function submitFolder(
  values: FolderValues,
  folder?: Folder,
): Promise<void> {
  const id = await storeFolder(values, folder);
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
      onSave={(values) => submitFolder(values, form.folder)}
      onClose={close}
    />
  );
}
