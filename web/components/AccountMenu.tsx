/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
 * @see https://react.dev/reference/react/useEffect
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DOWNLOAD_URL } from "@/lib/download";
import { ABOUT_PAGE, type Locale, localePath } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { QUIET_BUTTON } from "@/lib/styles";
import type { Account } from "@/lib/types";

/** Styles of a menu item. */
const ITEM =
  "block w-full rounded-lg px-3 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover";

/** Properties of the account menu. */
interface AccountMenuProps {
  locale: Locale;
  account: Account;
  accountUrl: string;
  onSignOut: () => void;
}

/** Name of the signed-in user that opens a menu with the account page, the Mac app, the landing page, the sign-out and the languages. */
export function AccountMenu({
  locale,
  account,
  accountUrl,
  onSignOut,
}: AccountMenuProps) {
  const { download, languages, manager: texts } = messages[locale];
  const name = account.name?.trim() || account.email || texts.account;
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (event: Event) => {
      const isInside =
        event.type === "pointerdown" &&
        ref.current?.contains(event.target as Node);
      const isOtherKey =
        event instanceof KeyboardEvent && event.key !== "Escape";
      if (ref.current && !isInside && !isOtherKey) {
        ref.current.open = false;
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary
        className={`max-w-56 cursor-pointer list-none [&::-webkit-details-marker]:hidden ${QUIET_BUTTON}`}
      >
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 place-items-center rounded-full bg-danger text-xs font-semibold text-background uppercase"
        >
          {name[0]}
        </span>
        <span className="truncate max-sm:sr-only">{name}</span>
      </summary>
      <div className="absolute right-0 z-20 mt-1 w-max min-w-48 rounded-xl border border-line bg-background p-1.5 shadow-lg">
        <a href={accountUrl} className={ITEM}>
          {texts.account}
        </a>
        <a href={DOWNLOAD_URL} className={ITEM}>
          {download}
        </a>
        <Link href={localePath(locale, ABOUT_PAGE)} className={ITEM}>
          {texts.about}
        </Link>
        <button type="button" onClick={onSignOut} className={ITEM}>
          {texts.signOut}
        </button>
        <div className="mt-1.5 border-t border-line px-3 pt-2.5 pb-1.5">
          <LanguageSwitcher current={locale} label={languages} />
        </div>
      </div>
    </details>
  );
}
