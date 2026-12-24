/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 */
import { Keys } from "@/components/Keys";
import type { ShortcutRow } from "@/lib/shortcut-rows";

/** Properties of the list of keys. */
interface ShortcutsDialogProps {
  title: string;
  /** Text of the button that closes the window. */
  done: string;
  rows: ShortcutRow[];
}

/** Window with the keys of the bookmark manager. */
export function ShortcutsDialog({ title, done, rows }: ShortcutsDialogProps) {
  return (
    <dialog
      id="shortcuts"
      aria-label={title}
      className="ui-dialog ui-dialog-wide flex-col open:flex"
    >
      <h2 className="ui-dialog-title">{title}</h2>
      <dl
        tabIndex={0}
        autoFocus
        className="ui-keys -mx-2 min-h-0 overflow-y-auto overscroll-contain rounded-control px-2 py-1 outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
      >
        {rows.map(([shortcuts, action]) => (
          <div key={action}>
            <dt>
              {shortcuts.map((shortcut) => (
                <Keys key={shortcut}>{shortcut}</Keys>
              ))}
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
      <form method="dialog" className="ui-dialog-buttons">
        <button
          type="submit"
          tabIndex={0}
          className="ui-button ui-button-primary"
        >
          {done}
        </button>
      </form>
    </dialog>
  );
}
