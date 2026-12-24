/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event
 */
import { connectAccount } from "@/lib/changes";
import { changeLibrary, loadLibrary, watchTabs } from "@/lib/library";
import { flushSync, sync } from "@/lib/sync";
import type { Session } from "@/lib/types";
import { SIGNED_IN_KEY } from "@/lib/visitor";

/**
 * Shows the data of this device.
 *
 * - connects the data to the account of the signed-in user
 * - asks the browser to keep the data of the user
 * - updates the mark of the landing page about the sign-in
 */
async function prepare(session: Session | null): Promise<void> {
  if (session) {
    const { user, contents } = session;
    await changeLibrary((data) => connectAccount(data, user, contents));
    localStorage.setItem(SIGNED_IN_KEY, "true");
    void navigator.storage?.persist?.();
  } else if (!(await loadLibrary()).user) {
    localStorage.removeItem(SIGNED_IN_KEY);
  }
}

/**
 * Starts the work with the data of this device.
 *
 * - shows the data and exchanges it with the account
 * - repeats the exchange when the page becomes visible and when the connection returns
 * - sends the waiting changes when the page is hidden
 * - returns a function that stops the work
 */
export function startSession(session: Session | null): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const stopTabs = watchTabs();
  prepare(session)
    .then(sync)
    .catch((error) => console.error("Failed to open the bookmarks:", error));
  window.addEventListener("online", () => void sync(), { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.visibilityState === "visible") {
        void sync();
      } else {
        flushSync();
      }
    },
    { signal },
  );
  return () => {
    controller.abort();
    stopTabs();
  };
}
