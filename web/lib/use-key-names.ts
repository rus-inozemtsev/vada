/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useSyncExternalStore } from "react";
import { isApple, nameKeys } from "@/lib/keys";

/** Does nothing, because the platform does not change. */
function subscribe(): () => void {
  return () => {};
}

/** Returns the name of a shortcut on the platform of the user for a tooltip. */
export function useKeyNames(shortcut: string): string {
  return useSyncExternalStore(
    subscribe,
    () => (isApple() ? shortcut : nameKeys(shortcut)),
    () => shortcut,
  );
}
