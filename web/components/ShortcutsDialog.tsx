/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 */
import { Keys } from "@/components/Keys";
import type { Messages } from "@/lib/messages";
import { ACTION_BUTTON, WINDOW } from "@/lib/styles";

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
      className={`max-w-dialog-wide ${WINDOW}`}
    >
      <h2 className="text-lg">{texts.shortcuts}</h2>
      <dl className="my-5 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2.5">
        {rows.map(([shortcuts, action]) => (
          <div key={action} className="contents">
            <dt className="flex gap-1">
              {shortcuts.map((shortcut) => (
                <Keys key={shortcut}>{shortcut}</Keys>
              ))}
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
