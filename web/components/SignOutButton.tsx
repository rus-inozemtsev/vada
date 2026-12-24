/**
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import { useActionState } from "react";
import { signOut } from "@/lib/sign-out";

/** Properties of the button. */
interface SignOutButtonProps {
  label: string;
  /** Text of a failure. */
  error: string;
  /** Page to open after the sign-out. */
  page: string;
  className: string;
}

/** Button that ends the session and erases the data of this device. */
export function SignOutButton({
  label,
  error,
  page,
  className,
}: SignOutButtonProps) {
  const [hasFailed, submit, isPending] = useActionState(
    () =>
      signOut(page).then(
        () => false,
        () => true,
      ),
    false,
  );
  return (
    <form action={submit}>
      <button
        type="submit"
        tabIndex={0}
        disabled={isPending}
        className={className}
      >
        {label}
      </button>
      {hasFailed && (
        <p role="alert" className="ui-error max-w-48 px-3 py-1.5">
          {error}
        </p>
      )}
    </form>
  );
}
