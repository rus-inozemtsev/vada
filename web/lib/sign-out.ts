import { UNSENT_QUESTION } from "@/lib/element-ids";
import { ask } from "@/lib/ask";
import { hasChanges } from "@/lib/changes";
import { changeLibrary, library } from "@/lib/library";
import { sync } from "@/lib/sync";
import { SIGNED_IN_KEY } from "@/lib/visitor";

/**
 * Ends the session and erases the data of this device.
 *
 * - sends the changes that are not in the account yet
 * - asks the user if they cannot be sent
 * - throws an error if the session does not end
 * - opens the given page
 */
export async function signOut(page: string): Promise<void> {
  await sync();
  const data = library.get();
  if (data && hasChanges(data) && !(await ask(UNSENT_QUESTION))) {
    return;
  }
  const { ok, status } = await fetch("/api/sign-out", { method: "POST" });
  if (!ok && status !== 401) {
    throw new Error(`The sign-out ended with status ${status}`);
  }
  await changeLibrary(() => null);
  localStorage.removeItem(SIGNED_IN_KEY);
  window.location.assign(page);
}
