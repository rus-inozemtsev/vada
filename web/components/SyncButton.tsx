"use client";

import type { Messages } from "@/lib/messages";
import { useStore } from "@/lib/store";
import { sync, syncStatus } from "@/lib/sync";

/** Button that starts an exchange with the service. It is hidden if the session has ended. */
export function SyncButton({
  texts,
}: {
  texts: Pick<Messages["device"], "retry" | "syncNow">;
}) {
  const status = useStore(syncStatus);
  if (status === "signedOut") {
    return null;
  }
  const isSyncing = status === "syncing";
  const hasFailed = status === "failed" || status === "offline";
  return (
    <button
      type="button"
      aria-disabled={isSyncing}
      onClick={() => {
        if (!isSyncing) {
          void sync();
        }
      }}
      className="ui-button ui-button-secondary"
    >
      {hasFailed ? texts.retry : texts.syncNow}
    </button>
  );
}
