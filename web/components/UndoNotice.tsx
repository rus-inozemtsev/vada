"use client";

import type { ReactNode } from "react";
import { runChange } from "@/lib/actions";
import { removal, undoRemoval } from "@/lib/removal";
import { useStore } from "@/lib/store";
import { NOTICE, QUIET_BUTTON } from "@/lib/styles";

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
        data-undo
        onClick={() => void runChange(undoRemoval)}
        className={`font-semibold text-foreground ${QUIET_BUTTON}`}
      >
        {children}
      </button>
    </div>
  );
}
