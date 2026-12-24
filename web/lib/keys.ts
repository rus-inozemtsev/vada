/** Names of the keys on keyboards without the signs of macOS. */
const KEY_NAMES: [string, string][] = [
  ["⌃", "Ctrl+"],
  ["⌥", "Alt+"],
  ["⇧", "Shift+"],
  ["⌘", "Ctrl+"],
  ["⌫", "Backspace"],
  ["↩", "Enter"],
];

/** Returns true if the main modifier of the platform is pressed without the others. */
export function isCommand(event: {
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}): boolean {
  const { altKey, ctrlKey, metaKey } = event;
  const isApple = document.documentElement.dataset.platform === "apple";
  return !altKey && (isApple ? metaKey && !ctrlKey : ctrlKey && !metaKey);
}

/** Writes a shortcut with the names of the keys on keyboards without the signs of macOS. */
export function nameKeys(shortcut: string): string {
  return KEY_NAMES.reduce(
    (text, [sign, name]) => text.replaceAll(sign, name),
    shortcut,
  );
}
