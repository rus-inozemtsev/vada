"use client";

import { library } from "@/lib/library";
import type { Messages } from "@/lib/messages";
import { useStore } from "@/lib/store";
import { syncStatus } from "@/lib/sync";

/** Properties of the state. */
interface SyncStateProps {
  /** True if the server has found the session of the visitor. */
  isSignedIn: boolean;
  texts: Messages["device"]["state"];
}

/** Word that tells where the data is and whether it matches the account. */
export function SyncState({ isSignedIn, texts }: SyncStateProps) {
  const data = useStore(library);
  const status = useStore(syncStatus);
  const hasUser = data ? data.user !== null : isSignedIn;
  const hasFailed = hasUser && (status === "failed" || status === "offline");
  return (
    <span role="status" className={hasFailed ? "text-danger" : "text-muted"}>
      {texts[hasUser ? status : "local"]}
    </span>
  );
}
