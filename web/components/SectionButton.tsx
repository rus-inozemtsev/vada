/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 */
"use client";

import { type ReactNode, useState } from "react";
import { allowDrop, type DroppedItem, readDrop, startDrag } from "@/lib/drag";

/** Properties of the section button. */
interface SectionButtonProps {
  isCurrent: boolean;
  onSelect: () => void;
  /** Handles an item that is dropped on the button. Without it nothing can be dropped. */
  onDropItem?: (item: DroppedItem) => void;
  /** Identifier of the folder that can be dragged by the button. */
  folderId?: string;
  children: ReactNode;
}

/** Button that opens a section and accepts dragged bookmarks and folders. */
export function SectionButton({
  isCurrent,
  onSelect,
  onDropItem,
  folderId,
  children,
}: SectionButtonProps) {
  const [isTarget, setIsTarget] = useState(false);
  return (
    <button
      type="button"
      aria-current={isCurrent ? "true" : undefined}
      onClick={onSelect}
      draggable={folderId !== undefined}
      onDragStart={(event) => {
        if (folderId) {
          startDrag(event, { kind: "folder", id: folderId });
        }
      }}
      onDragOver={(event) => {
        if (onDropItem) {
          setIsTarget(allowDrop(event));
        }
      }}
      onDragLeave={() => setIsTarget(false)}
      onDrop={(event) => {
        setIsTarget(false);
        const item = readDrop(event);
        if (item) {
          onDropItem?.(item);
        }
      }}
      className={`min-w-0 flex-1 truncate rounded-lg px-2.5 py-1.5 text-left outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-foreground/30 aria-[current=true]:bg-line/60 ${isTarget ? "ring-2 ring-danger" : ""}`}
    >
      {children}
    </button>
  );
}
