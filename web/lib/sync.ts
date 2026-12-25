/**
 * @see https://github.com/rus-inozemtsev/vada#synchronization
 * @see https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive
 */
import {
  acceptAnswer,
  describeChanges,
  type LocalData,
  recordOrigins,
  type SyncAnswer,
} from "@/lib/changes";
import { changeLibrary, library, loadLibrary } from "@/lib/library";
import { createStore } from "@/lib/store";

/** State of the exchange with the service. */
export type SyncStatus =
  "synced" | "syncing" | "offline" | "failed" | "signedOut";

/** Pause after a change before the exchange, in milliseconds. */
const DELAY = 1000;

/** Largest request that the browser finishes after the page closes, in characters. */
const MAX_KEEPALIVE_LENGTH = 30_000;

/** Statuses of a proxy that cannot reach the service. */
const UNAVAILABLE = [502, 503, 504];

/** Current state of the exchange. */
export const syncStatus = createStore<SyncStatus>("syncing");

let running: Promise<void> | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Sends the changes of this device. Returns null if the service cannot be reached. */
async function send(data: LocalData): Promise<Response | null> {
  const body = JSON.stringify(describeChanges(data));
  try {
    const response = await fetch("/api/sync", {
      method: "POST",
      keepalive: body.length < MAX_KEEPALIVE_LENGTH,
      headers: { "content-type": "application/json" },
      body,
    });
    return UNAVAILABLE.includes(response.status) ? null : response;
  } catch {
    return null;
  }
}

/**
 * Makes the bookmarks on this device and in the account the same.
 *
 * - does nothing without an account
 * - sends the changes and applies the answer to the local data
 * - starts again if the local data has changed during the request
 * - opens the page again if another user has signed in
 */
async function exchange(): Promise<void> {
  let data = library.get() ?? (await loadLibrary());
  while (data.user) {
    syncStatus.set("syncing");
    const sent = data;
    const response = await send(sent);
    if (response?.status === 409) {
      window.location.reload();
      return;
    }
    if (!response?.ok) {
      const isSignedOut = response?.status === 401;
      const failure = response ? "failed" : "offline";
      syncStatus.set(isSignedOut ? "signedOut" : failure);
      return;
    }
    const answer: SyncAnswer = await response.json();
    let isAccepted = false;
    data = await changeLibrary((current) => {
      const next = acceptAnswer(current, answer, sent);
      isAccepted = next !== current;
      return next;
    });
    if (isAccepted) {
      syncStatus.set("synced");
      return;
    }
  }
}

/** Starts an exchange, or waits for the one that is in progress. */
export function sync(): Promise<void> {
  clearTimeout(timer);
  timer = undefined;
  running ??= exchange()
    .catch((error) => {
      console.error("Failed to exchange the bookmarks:", error);
      syncStatus.set("failed");
    })
    .finally(() => {
      running = null;
    });
  return running;
}

/** Changes the data of this device and starts an exchange after a pause. */
export async function saveChange(
  change: (data: LocalData) => LocalData,
  delay = DELAY,
): Promise<void> {
  await changeLibrary((data) => recordOrigins(data, change(data)));
  clearTimeout(timer);
  timer = setTimeout(() => void sync(), delay);
}

/** Starts the delayed exchange at once. */
export function flushSync(): void {
  if (timer !== undefined) {
    void sync();
  }
}
