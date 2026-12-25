"use client";

import { AccountButton } from "@/components/AccountButton";
import { library } from "@/lib/library";
import { useStore } from "@/lib/store";
import type { User } from "@/lib/types";

/** Properties of the button. */
interface SessionButtonProps {
  /** User whose session the server has found. */
  initial: User | null;
  /** Name of the menu of a signed-in user. */
  label: string;
  /** Text for a visitor without an account. */
  signedOut: string;
  isCompact?: boolean;
}

/** Button of the account menu with the user whose data this browser keeps. */
export function SessionButton({
  initial,
  label,
  signedOut,
  isCompact,
}: SessionButtonProps) {
  const data = useStore(library);
  const user = data ? data.user : initial;
  return (
    <AccountButton
      user={user}
      label={user ? label : signedOut}
      isCompact={isCompact}
    />
  );
}
