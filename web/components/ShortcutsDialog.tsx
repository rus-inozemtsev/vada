/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 */
"use client";

import { useEffect, useRef } from "react";
import type { Messages } from "@/lib/messages";
import { ACTION_BUTTON, KEY } from "@/lib/styles";

/** Properties of the list of keys. */
interface ShortcutsDialogProps {
  texts: Messages["manager"];
  onClose: () => void;
}

/** Window with the keys of the bookmark manager. */
export function ShortcutsDialog({ texts, onClose }: ShortcutsDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { keys } = texts;

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const rows: [string, string][] = [
    ["/", keys.search],
    ["↑ ↓", keys.move],
    ["← →", keys.switchList],
    ["Enter", keys.open],
    ["N", texts.addBookmark],
    ["F", texts.newFolder],
    ["E", texts.edit],
    ["Delete", texts.remove],
    ["Esc", keys.close],
    ["?", texts.shortcuts],
  ];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={texts.shortcuts}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-background p-5 text-sm text-foreground shadow-xl backdrop:bg-foreground/30 sm:p-6"
    >
      <h2 className="text-lg">{texts.shortcuts}</h2>
      <dl className="my-5 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2.5">
        {rows.map(([key, action]) => (
          <div key={key} className="contents">
            <dt>
              <kbd className={KEY}>{key}</kbd>
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
      <form method="dialog">
        <button type="submit" className={ACTION_BUTTON}>
          {keys.done}
        </button>
      </form>
    </dialog>
  );
}
