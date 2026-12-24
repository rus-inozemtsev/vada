/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel
 */
import type { LocalData } from "@/lib/changes";
import { updateData } from "@/lib/database";
import { createStore, useStore } from "@/lib/store";
import type { Contents } from "@/lib/types";

/** Name of the channel that tells the other tabs about a change. */
const CHANNEL = "library";

/** Data of this device. It is null until the browser reads it. */
export const library = createStore<LocalData | null>(null);

/** Tells the other tabs that the data has changed. */
function notifyTabs(): void {
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage(null);
  channel.close();
}

/** Reads the data of this device and shows it. */
export async function loadLibrary(): Promise<LocalData> {
  const data = await updateData((current) => current);
  library.set(data);
  return data;
}

/** Changes the data of this device and shows the result in all tabs. */
export async function changeLibrary(
  change: (data: LocalData) => LocalData | null,
): Promise<LocalData> {
  const data = await updateData(change);
  library.set(data);
  notifyTabs();
  return data;
}

/** Shows the changes of the other tabs. Returns a function that stops it. */
export function watchTabs(): () => void {
  const channel = new BroadcastChannel(CHANNEL);
  channel.onmessage = () => void loadLibrary();
  return () => channel.close();
}

/** Returns the data of this device, or the data of the first screen until the browser reads it. */
export function useContents(initial: Contents | null): Contents | null {
  return useStore(library) ?? initial;
}
