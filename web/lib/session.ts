/**
 * @see https://nextjs.org/docs/app/api-reference/functions/headers
 */
import { headers } from "next/headers";
import { apiUrl } from "@/lib/env";
import type { Folder } from "@/lib/types";

/**
 * Returns the folders of the visitor.
 *
 * - returns null if the request has no cookies
 * - sends the cookies to the Vada API
 * - returns null if the visitor is not signed in
 * - throws an error if the API answers with another error
 */
export async function getFolders(): Promise<Folder[] | null> {
  const cookie = (await headers()).get("cookie");
  if (!cookie) {
    return null;
  }
  const response = await fetch(apiUrl("/api/folders"), {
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
