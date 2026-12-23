"use client";

import { startDrag } from "@/lib/drag";
import type { Messages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";
import type { Bookmark } from "@/lib/types";

/** Properties of the bookmark row. */
interface BookmarkRowProps {
  bookmark: Bookmark;
  /** Name of the folder to show next to the address. */
  folderName?: string;
  texts: Messages["manager"];
  onEdit: () => void;
  onRemove: () => void;
}

/** Bookmark with its address and actions. It can be dragged to a folder. */
export function BookmarkRow({
  bookmark,
  folderName,
  texts,
  onEdit,
  onRemove,
}: BookmarkRowProps) {
  return (
    <li
      draggable
      onDragStart={(event) =>
        startDrag(event, { kind: "bookmark", id: bookmark.id })
      }
      className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-b border-line py-3"
    >
      <div className="min-w-0 flex-1 basis-64">
        <a
          href={bookmark.url}
          data-bookmark={bookmark.id}
          target="_blank"
          rel="noopener noreferrer"
          draggable={false}
          className="block truncate rounded outline-none hover:text-danger focus-visible:text-danger focus-visible:ring-2 focus-visible:ring-foreground/30"
        >
          {bookmark.title}
        </a>
        <p className="truncate text-base text-muted">
          {new URL(bookmark.url).hostname}
          {folderName && ` · ${folderName}`}
        </p>
      </div>
      <div className="flex gap-4 text-muted">
        <button type="button" onClick={onEdit} className={TEXT_BUTTON}>
          {texts.edit}
        </button>
        <button type="button" onClick={onRemove} className={TEXT_BUTTON}>
          {texts.remove}
        </button>
      </div>
    </li>
  );
}
