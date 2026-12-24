/**
 * @see https://nextjs.org/docs/app/api-reference/functions/headers
 */
import { headers } from "next/headers";
import { apiUrl } from "@/lib/env";
import type { Account, Folder } from "@/lib/types";

/** Data of a signed-in visitor. */
interface Session {
  account: Account;
  folders: Folder[];
}

/**
 * Requests data of the visitor from the Vada API.
 *
 * - sends the cookies of the visitor
 * - returns null if the visitor is not signed in
 * - throws an error if the API answers with another error
 */
async function request<T>(path: string, cookie: string): Promise<T | null> {
  const response = await fetch(apiUrl(path), {
    headers: { cookie },
    cache: "no-store",
  });
  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Vada API answered with status ${response.status}`);
  }
  return response.json();
}

/** Returns the account of the visitor, or null if the visitor is not signed in. */
export async function getAccount(): Promise<Account | null> {
  const cookie = (await headers()).get("cookie");
  return cookie ? request<Account>("/api/me", cookie) : null;
}

/**
 * Returns the account and the folders of the visitor.
 *
 * - returns null if the request has no cookies or the visitor is not signed in
 */
export async function getSession(): Promise<Session | null> {
  const cookie = (await headers()).get("cookie");
  if (!cookie) {
    return null;
  }
  const [account, folders] = await Promise.all([
    request<Account>("/api/me", cookie),
    request<Folder[]>("/api/folders", cookie),
  ]);
  return account && folders && { account, folders };
}
