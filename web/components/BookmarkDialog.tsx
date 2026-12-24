"use client";

import { Dialog } from "@/components/Dialog";
import { FolderSelect } from "@/components/FolderSelect";
import type { FormTexts } from "@/components/Forms";
import type { BookmarkValues } from "@/lib/changes";
import type { Draft } from "@/lib/state";
import { FIELD } from "@/lib/styles";
import type { Bookmark, Folder } from "@/lib/types";

/** Properties of the bookmark form. */
interface BookmarkDialogProps {
  texts: FormTexts;
  folders: Folder[];
  /** Bookmark to edit. Without it the form creates a bookmark. */
  bookmark?: Bookmark;
  /** Values of a new bookmark. */
  draft?: Draft;
  /** Folder of a new bookmark. */
  folderId: string | null;
  onSave: (values: BookmarkValues) => Promise<void>;
  onClose: () => void;
}

/** Form that creates or edits a bookmark. */
export function BookmarkDialog({
  texts,
  folders,
  bookmark,
  draft,
  folderId,
  onSave,
  onClose,
}: BookmarkDialogProps) {
  return (
    <Dialog
      title={bookmark ? texts.edit : texts.addBookmark}
      texts={texts}
      onClose={onClose}
      onSubmit={(data) =>
        onSave({
          url: String(data.get("url")),
          title: String(data.get("title")),
          folderId: String(data.get("folderId")) || null,
        })
      }
    >
      <label className="block space-y-1.5">
        <span className="block font-medium">{texts.address}</span>
        <input
          name="url"
          type="url"
          required
          defaultValue={bookmark?.url ?? draft?.url}
          placeholder="https://"
          className={FIELD}
        />
      </label>
      <label className="block space-y-1.5">
        <span className="block font-medium">{texts.name}</span>
        <input
          name="title"
          maxLength={1000}
          defaultValue={bookmark?.title ?? draft?.title}
          className={FIELD}
        />
      </label>
      <FolderSelect
        name="folderId"
        label={texts.folder}
        emptyLabel={texts.noFolder}
        folders={folders}
        value={bookmark ? bookmark.folderId : folderId}
      />
    </Dialog>
  );
}
