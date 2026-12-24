"use client";

import type { ReactNode } from "react";
import { library } from "@/lib/library";
import { useStore } from "@/lib/store";
import { syncStatus } from "@/lib/sync";

/** Properties of the gate. */
interface AccountGateProps {
  /** True if the server has found the session of the visitor. */
  isSignedIn: boolean;
  /** Visitors who see the contents: with an account, or without a session. */
  audience: "user" | "guest";
  children: ReactNode;
}

/** Shows its contents only to visitors with an account, or only to those who can sign in. */
export function AccountGate({
  isSignedIn,
  audience,
  children,
}: AccountGateProps) {
  const data = useStore(library);
  const status = useStore(syncStatus);
  const hasUser = data ? data.user !== null : isSignedIn;
  const isGuest = !hasUser || status === "signedOut";
  return (audience === "user" ? hasUser : isGuest) ? children : null;
}
