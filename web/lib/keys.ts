/** Names of the keys on keyboards without the signs of macOS. */
const KEY_NAMES: [string, string][] = [
  ["⌃", "Ctrl+"],
  ["⌥", "Alt+"],
  ["⇧", "Shift+"],
  ["⌘", "Ctrl+"],
  ["⌫", "Backspace"],
  ["↩", "Enter"],
];

/** Returns true on the devices of Apple, whose keyboards have their own signs of the keys. */
export function isApple(): boolean {
  return document.documentElement.dataset.platform === "apple";
}

/** Returns true if the main modifier of the platform is pressed without the others. */
export function isCommand(event: {
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}): boolean {
  const { altKey, ctrlKey, metaKey } = event;
  return !altKey && (isApple() ? metaKey && !ctrlKey : ctrlKey && !metaKey);
}

/** Writes a shortcut with the names of the keys on keyboards without the signs of macOS. */
export function nameKeys(shortcut: string): string {
  return KEY_NAMES.reduce(
    (text, [sign, name]) => text.replaceAll(sign, name),
    shortcut,
  );
}
