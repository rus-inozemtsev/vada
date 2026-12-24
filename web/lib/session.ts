/**
 * @see https://nextjs.org/docs/app/api-reference/functions/headers
 * @see https://react.dev/reference/react/cache
 */
import { headers } from "next/headers";
import { cache } from "react";
import { apiUrl } from "@/lib/env";
import type { Bookmark, Folder, Section, Session, User } from "@/lib/types";

/** Signed-in user with the language of the account. */
interface Account extends User {
  language: string | null;
}

/** Bookmark in the answer of the API. */
type SavedBookmark = Omit<Bookmark, "createdAt"> & { createdAt: string };

/**
 * Requests data of the visitor from the Vada API.
 *
 * - sends the cookies of the visitor
 * - returns null if the visitor has no cookies or is not signed in
 * - returns null and writes an error to the log if the API is not available
 */
async function request<T>(path: string): Promise<T | null> {
  const cookie = (await headers()).get("cookie");
  if (!cookie) {
    return null;
  }
  try {
    const response = await fetch(apiUrl(path), {
      headers: { cookie },
      cache: "no-store",
    });
    if (response.ok) {
      return await response.json();
    }
    if (response.status !== 401) {
      console.error(`Vada API answered with status ${response.status}`);
    }
  } catch (error) {
    console.error("Vada API is not available:", error);
  }
  return null;
}

/** Returns the account of the visitor once for each request. */
export const getAccount = cache(() => request<Account>("/api/me"));

/** Returns the user with the folders and the first bookmarks of a section. */
export async function getSession(section: Section): Promise<Session | null> {
  const account = await getAccount();
  if (!account) {
    return null;
  }
  const filter =
    section === "all" ? "" : `?folder=${encodeURIComponent(section)}`;
  const [folders, page] = await Promise.all([
    request<Folder[]>("/api/folders"),
    request<{ items: SavedBookmark[] }>(`/api/bookmarks${filter}`),
  ]);
  const { id, name, email } = account;
  return {
    user: { id, name, email },
    contents: {
      folders: folders ?? [],
      bookmarks: (page?.items ?? []).map((bookmark) => ({
        ...bookmark,
        createdAt: Date.parse(bookmark.createdAt),
      })),
    },
  };
}
