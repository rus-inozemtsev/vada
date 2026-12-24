import type { ManagerMessages } from "@/lib/manager-messages";

/** Keys of one action and the name of the action. */
export type ShortcutRow = [string[], string];

/** Keys that differ between the website and the Mac app. */
interface PlatformKeys {
  /** Keys of a new bookmark. */
  add: string[];
  /** Keys that only one of them has. */
  extra?: ShortcutRow[];
}

/** Lists the keys of the bookmark manager. */
export function shortcutRows(
  texts: ManagerMessages,
  { add, extra = [] }: PlatformKeys,
): ShortcutRow[] {
  const { keys } = texts;
  return [
    [["⌘K", "/"], keys.search],
    [add, texts.addBookmark],
    [["F"], texts.newFolder],
    [["Enter"], keys.open],
    [["⌘E", "E"], texts.edit],
    [["⌘↩"], texts.save],
    [["⌘⌫", "⌫"], texts.remove],
    [["⌘Z"], texts.undo],
    [["↑", "↓", "Home", "End"], keys.move],
    [["←", "→"], keys.switchList],
    [["Esc"], keys.close],
    ...extra,
    [["⌘/", "?"], texts.shortcuts],
  ];
}
