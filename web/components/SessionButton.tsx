"use client";

import { AccountButton } from "@/components/AccountButton";
import { library } from "@/lib/library";
import { useStore } from "@/lib/store";
import type { User } from "@/lib/types";

/** Properties of the button. */
interface SessionButtonProps {
  /** User whose session the server has found. */
  initial: User | null;
  /** Name of the menu for a visitor without an account. */
  label: string;
  isCompact?: boolean;
}

/** Button of the account menu with the user whose data this browser keeps. */
export function SessionButton({
  initial,
  label,
  isCompact,
}: SessionButtonProps) {
  const data = useStore(library);
  return (
    <AccountButton
      user={data ? data.user : initial}
      label={label}
      isCompact={isCompact}
    />
  );
}
