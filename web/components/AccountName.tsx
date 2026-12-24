"use client";

import { Icon } from "@/components/Icon";
import { initials } from "@/lib/initials";
import { library } from "@/lib/library";
import { useStore } from "@/lib/store";
import type { User } from "@/lib/types";

/** Properties of the name. */
interface AccountNameProps {
  /** User whose session the server has found. */
  initial: User | null;
  /** Name of the menu for a visitor without an account. */
  label: string;
}

/** Circle with the letters of the user and the name, or the icon of the menu without an account. */
export function AccountName({ initial, label }: AccountNameProps) {
  const data = useStore(library);
  const user = data ? data.user : initial;
  if (!user) {
    return (
      <>
        <Icon name="menu" />
        <span className="sr-only">{label}</span>
      </>
    );
  }
  const letters = initials(user.name, user.email);
  const name = user.name?.trim() || user.email || label;
  return (
    <>
      {letters ? (
        <span
          aria-hidden="true"
          title={name}
          className="ui-avatar ui-avatar-own"
        >
          {letters}
        </span>
      ) : (
        <Icon name="menu" />
      )}
      <span className="truncate max-2xl:sr-only">{name}</span>
    </>
  );
}
