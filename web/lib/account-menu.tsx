/**
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 */
import type { ReactNode } from "react";
import { connection } from "next/server";
import { AccountMenu } from "@/components/AccountMenu";
import { accountUrl } from "@/lib/env";
import type { Locale } from "@/lib/locales";
import { getAccount } from "@/lib/session";

/**
 * Builds the account menu for a page of the site.
 *
 * - waits for a request
 * - requests the account of the visitor
 * - returns null if the visitor is not signed in or the API does not answer
 */
export async function loadAccountMenu(
  locale: Locale,
  page?: string,
): Promise<ReactNode> {
  await connection();
  try {
    const account = await getAccount();
    return (
      account && (
        <AccountMenu
          locale={locale}
          account={account}
          accountUrl={accountUrl(locale)}
          page={page}
        />
      )
    );
  } catch (error) {
    console.error("Failed to load the account:", error);
    return null;
  }
}
