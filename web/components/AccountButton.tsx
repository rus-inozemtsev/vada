/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using
 */
import { Icon } from "@/components/Icon";
import { ACCOUNT_MENU } from "@/lib/element-ids";
import { initials } from "@/lib/initials";
import type { User } from "@/lib/types";

/** Properties of the button. */
interface AccountButtonProps {
  /** Signed-in user, or null without an account. */
  user: Pick<User, "name" | "email"> | null;
  /** Name of the menu, or the text for a visitor without an account. */
  label: string;
  /** Tells whether the button is only a circle. */
  isCompact?: boolean;
}

/** Circle of the user that opens the menu of the account. The full form also shows the name. */
export function AccountButton({
  user,
  label,
  isCompact = false,
}: AccountButtonProps) {
  const name = user?.name?.trim() || user?.email;
  const title = name ? `${label}: ${name}` : label;
  const letters = user && initials(user.name, user.email);
  const circle = (
    <span
      aria-hidden="true"
      className={`ui-avatar ${user ? "ui-avatar-own" : ""}`}
    >
      {letters || <Icon name="user" />}
    </span>
  );
  if (isCompact) {
    return (
      <button
        type="button"
        tabIndex={0}
        popoverTarget={ACCOUNT_MENU}
        aria-label={title}
        title={title}
        className="grid size-control shrink-0 place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:-mr-1.5 pointer-coarse:size-touch"
      >
        {circle}
      </button>
    );
  }
  return (
    <button
      type="button"
      tabIndex={0}
      popoverTarget={ACCOUNT_MENU}
      aria-label={title}
      title={title}
      className="flex h-11 w-full shrink-0 items-center gap-2.5 rounded-control px-2 text-left outline-none hover:bg-hover compact:justify-center compact:px-0 focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset"
    >
      {circle}
      <span className="min-w-0 truncate compact:hidden">{name ?? label}</span>
      <Icon name="switch" className="ml-auto text-faint compact:hidden" />
    </button>
  );
}
