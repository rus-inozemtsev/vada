"use client";

import type { ReactNode } from "react";
import { runChange } from "@/lib/actions";
import { removal, undoRemoval } from "@/lib/removal";
import { useStore } from "@/lib/store";
import { NOTICE } from "@/lib/styles";

/** Properties of the message about a deletion. */
interface UndoNoticeProps {
  text: string;
  /** Contents of the button. */
  children: ReactNode;
}

/** Message at the bottom of the window with a button that returns the deleted item. */
export function UndoNotice({ text, children }: UndoNoticeProps) {
  if (!useStore(removal)) {
    return null;
  }
  return (
    <div role="status" className={NOTICE}>
      {text}
      <button
        type="button"
        tabIndex={0}
        data-undo
        onClick={() => void runChange(undoRemoval)}
        className="ui-button ui-button-quiet"
      >
        {children}
      </button>
    </div>
  );
}
