/**
 * @see https://swr.vercel.app/docs/mutation
 */
"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  BookmarkDialog,
  type BookmarkValues,
} from "@/components/BookmarkDialog";
import { AccountMenu } from "@/components/AccountMenu";
import { BookmarkRow } from "@/components/BookmarkRow";
import { Brand } from "@/components/Brand";
import { FolderDialog, type FolderValues } from "@/components/FolderDialog";
import { FolderTree } from "@/components/FolderTree";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { SectionButton } from "@/components/SectionButton";
import { ApiError, load, send } from "@/lib/api";
import type { DroppedItem } from "@/lib/drag";
import {
  focusAfterRemoval,
  focusedBookmark,
  focusedSection,
  focusSection,
} from "@/lib/focus";
import type { Locale } from "@/lib/locales";
import { errorText, messages } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";
import type { Account, Bookmark, Folder, Section } from "@/lib/types";
import { useBookmarks } from "@/lib/use-bookmarks";
import { useDebounced } from "@/lib/use-debounced";
import { useShortcuts } from "@/lib/use-shortcuts";

/** Pause in typing after which the search starts, in milliseconds. */
const SEARCH_DELAY = 250;

/** Open form. */
type Form =
  | { kind: "bookmark"; bookmark?: Bookmark }
  | { kind: "folder"; folder?: Folder }
  | { kind: "shortcuts" };

/** Properties of the bookmark manager. */
interface ManagerProps {
  locale: Locale;
  account: Account;
  initialFolders: Folder[];
  accountUrl: string;
}

/** Bookmarks of the user with the folder tree and the search. */
export function Manager({
  locale,
  account,
  initialFolders,
  accountUrl,
}: ManagerProps) {
  const texts = messages[locale].manager;
  const [selected, setSelected] = useState<Section>("all");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<Form | null>(null);
  const [notice, setNotice] = useState("");
  const [isTreeOpen, setIsTreeOpen] = useState(false);

  const settledSearch = useDebounced(search.trim(), SEARCH_DELAY);
  const query = search.trim() && settledSearch;
  const { data: folders = initialFolders, mutate: refreshFolders } = useSWR<
    Folder[]
  >("/api/folders", load, { fallbackData: initialFolders });
  const folder = folders.find(({ id }) => id === selected);
  const section =
    folder || selected === "all" || selected === "none" ? selected : "all";
  const list = useBookmarks(section, query);

  const heading =
    folder?.name ?? (section === "none" ? texts.noFolder : texts.all);

  /** Loads the folders and the bookmarks again. */
  const refresh = () => Promise.all([refreshFolders(), list.refresh()]);

  /** Opens a section and leaves the search. */
  const select = (next: Section) => {
    setSelected(next);
    setSearch("");
    setNotice("");
    setIsTreeOpen(false);
  };

  /** Runs a change outside a form and shows its error. */
  const run = async (change: () => Promise<unknown>) => {
    setNotice("");
    try {
      await change();
    } catch (error) {
      setNotice(errorText(texts, error instanceof ApiError ? error.code : ""));
    }
    await refresh();
  };

  const signOut = () =>
    run(async () => {
      await send("POST", "/api/sign-out");
      window.location.reload();
    });

  const saveBookmark = async (
    bookmark: Bookmark | undefined,
    values: BookmarkValues,
  ) => {
    setNotice("");
    if (bookmark) {
      await send("PATCH", `/api/bookmarks/${bookmark.id}`, values);
    } else {
      const { status } = await send("POST", "/api/bookmarks", values);
      if (status !== 201) {
        setNotice(texts.exists);
      }
    }
    await refresh();
  };

  const saveFolder = async (
    edited: Folder | undefined,
    values: FolderValues,
  ) => {
    if (edited) {
      await send("PATCH", `/api/folders/${edited.id}`, values);
      await refresh();
    } else {
      const { data } = await send<Folder>("POST", "/api/folders", values);
      await refreshFolders();
      select(data.id);
    }
  };

  const removeBookmark = (bookmark: Bookmark) => {
    if (window.confirm(texts.deleteBookmark)) {
      const moveFocus = focusAfterRemoval(bookmark.id);
      void run(async () => {
        await send("DELETE", `/api/bookmarks/${bookmark.id}`);
        moveFocus();
      });
    }
  };

  const removeFolder = (removed: Folder) => {
    if (window.confirm(texts.deleteFolder)) {
      void run(async () => {
        await send("DELETE", `/api/folders/${removed.id}`);
        const next = removed.parentId ?? "all";
        select(next);
        focusSection(next);
      });
    }
  };

  const drop = ({ kind, id }: DroppedItem, folderId: string | null) => {
    if (kind === "bookmark") {
      void run(() => send("PATCH", `/api/bookmarks/${id}`, { folderId }));
    } else if (id !== folderId) {
      void run(() =>
        send("PATCH", `/api/folders/${id}`, { parentId: folderId }),
      );
    }
  };

  /** Runs an action with the bookmark or the folder that has the focus. */
  const withFocused = (
    onBookmark: (bookmark: Bookmark) => void,
    onFolder: (folder: Folder) => void,
  ) => {
    const bookmark = list.bookmarks.find(({ id }) => id === focusedBookmark());
    const focusedFolder = folders.find(({ id }) => id === focusedSection());
    if (bookmark) {
      onBookmark(bookmark);
    } else if (focusedFolder) {
      onFolder(focusedFolder);
    }
  };

  useShortcuts({
    onAddBookmark: () => setForm({ kind: "bookmark" }),
    onAddFolder: () => setForm({ kind: "folder" }),
    onEdit: () =>
      withFocused(
        (bookmark) => setForm({ kind: "bookmark", bookmark }),
        (edited) => setForm({ kind: "folder", folder: edited }),
      ),
    onRemove: () => withFocused(removeBookmark, removeFolder),
    onShowHelp: () => setForm({ kind: "shortcuts" }),
  });

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-6">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="mr-auto">
          <Brand locale={locale} />
        </span>
        <LanguageSwitcher current={locale} label={messages[locale].languages} />
        <AccountMenu
          locale={locale}
          account={account}
          accountUrl={accountUrl}
          onSignOut={signOut}
        />
      </header>

      <div className="mt-10 grid gap-x-12 gap-y-6 md:grid-cols-[15rem_minmax(0,1fr)]">
        <aside>
          <button
            type="button"
            aria-expanded={isTreeOpen}
            onClick={() => setIsTreeOpen(!isTreeOpen)}
            className={`md:hidden ${TEXT_BUTTON}`}
          >
            {texts.folders}
          </button>
          <nav
            aria-label={texts.folders}
            className={`mt-3 flex-col gap-4 md:mt-0 md:flex ${isTreeOpen ? "flex" : "hidden"}`}
          >
            <div className="flex flex-col">
              <SectionButton
                section="all"
                isCurrent={!query && section === "all"}
                onSelect={() => select("all")}
              >
                {texts.all}
              </SectionButton>
              <SectionButton
                section="none"
                isCurrent={!query && section === "none"}
                onSelect={() => select("none")}
                onDropItem={(item) => drop(item, null)}
              >
                {texts.noFolder}
              </SectionButton>
            </div>
            <FolderTree
              folders={folders}
              section={query ? "" : section}
              onSelect={select}
              onDropItem={drop}
            />
            <button
              type="button"
              onClick={() => setForm({ kind: "folder" })}
              className={`ml-2.5 self-start ${TEXT_BUTTON}`}
            >
              {folder ? texts.subfolder : texts.newFolder}
            </button>
            <button
              type="button"
              aria-keyshortcuts="?"
              onClick={() => setForm({ kind: "shortcuts" })}
              className={`ml-2.5 hidden self-start text-muted md:block ${TEXT_BUTTON}`}
            >
              {texts.shortcuts}
            </button>
          </nav>
        </aside>

        <main className="flex min-w-0 flex-col gap-6">
          <div className="flex gap-3">
            <input
              type="search"
              data-search
              aria-keyshortcuts="/"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={texts.search}
              aria-label={texts.search}
              maxLength={200}
              className={FIELD}
            />
            <button
              type="button"
              onClick={() => setForm({ kind: "bookmark" })}
              className={PRIMARY_BUTTON}
            >
              {texts.add}
            </button>
          </div>

          {!query && (
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
              <h1 className="mr-auto min-w-0 truncate text-3xl">{heading}</h1>
              {folder && (
                <>
                  <button
                    type="button"
                    onClick={() => setForm({ kind: "folder", folder })}
                    className={TEXT_BUTTON}
                  >
                    {texts.edit}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFolder(folder)}
                    className={TEXT_BUTTON}
                  >
                    {texts.remove}
                  </button>
                </>
              )}
            </div>
          )}

          {(notice || list.hasError) && (
            <p role="status" className="text-danger">
              {notice || texts.failed}
            </p>
          )}

          {list.bookmarks.length > 0 ? (
            <ul className="border-t border-line">
              {list.bookmarks.map((bookmark) => (
                <BookmarkRow
                  key={bookmark.id}
                  bookmark={bookmark}
                  folderName={
                    query || section === "all"
                      ? folders.find(({ id }) => id === bookmark.folderId)?.name
                      : undefined
                  }
                  texts={texts}
                  onEdit={() => setForm({ kind: "bookmark", bookmark })}
                  onRemove={() => removeBookmark(bookmark)}
                />
              ))}
            </ul>
          ) : (
            !list.hasError && (
              <p className="text-muted">
                {list.isLoading
                  ? texts.loading
                  : query
                    ? texts.notFound
                    : texts.empty}
              </p>
            )
          )}

          {list.hasMore && (
            <button
              type="button"
              disabled={list.isValidating}
              onClick={list.showMore}
              className={`self-start ${TEXT_BUTTON}`}
            >
              {texts.more}
            </button>
          )}
        </main>
      </div>

      {form?.kind === "bookmark" && (
        <BookmarkDialog
          texts={texts}
          folders={folders}
          bookmark={form.bookmark}
          folderId={folder?.id ?? null}
          onSave={(values) => saveBookmark(form.bookmark, values)}
          onClose={() => setForm(null)}
        />
      )}
      {form?.kind === "shortcuts" && (
        <ShortcutsDialog texts={texts} onClose={() => setForm(null)} />
      )}
      {form?.kind === "folder" && (
        <FolderDialog
          texts={texts}
          folders={folders}
          folder={form.folder}
          parentId={folder?.id ?? null}
          onSave={(values) => saveFolder(form.folder, values)}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
