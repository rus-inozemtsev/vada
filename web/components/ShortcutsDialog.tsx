/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 */
import { Keys } from "@/components/Keys";
import type { Messages } from "@/lib/messages";

/** Window with the keys of the bookmark manager. */
export function ShortcutsDialog({ texts }: { texts: Messages["manager"] }) {
  const { keys } = texts;
  const rows: [string[], string][] = [
    [["⌘K", "/"], keys.search],
    [["N", "⌃⌥N"], texts.addBookmark],
    [["F"], texts.newFolder],
    [["Enter"], keys.open],
    [["⌘E", "E"], texts.edit],
    [["⌘↩"], texts.save],
    [["⌘⌫", "⌫"], texts.remove],
    [["⌘Z"], texts.undo],
    [["↑", "↓", "Home", "End"], keys.move],
    [["←", "→"], keys.switchList],
    [["Esc"], keys.close],
    [["⌘/", "?"], texts.shortcuts],
  ];

  return (
    <dialog
      id="shortcuts"
      aria-label={texts.shortcuts}
      className="ui-dialog ui-dialog-wide flex-col open:flex"
    >
      <h2 className="ui-dialog-title">{texts.shortcuts}</h2>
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
        <button type="submit" className="ui-button ui-button-primary">
          {keys.done}
        </button>
      </form>
    </dialog>
  );
}
