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
import { EmptyState } from "@/components/EmptyState";
import { FolderDialog, type FolderValues } from "@/components/FolderDialog";
import { FolderTree } from "@/components/FolderTree";
import { Icon } from "@/components/Icon";
import { IconButton } from "@/components/IconButton";
import { ShortcutsDialog } from "@/components/ShortcutsDialog";
import { SectionButton } from "@/components/SectionButton";
import { UndoNotice } from "@/components/UndoNotice";
import { Waves } from "@/components/Waves";
import { ApiError, load, send } from "@/lib/api";
import { DOWNLOAD_URL } from "@/lib/download";
import type { DroppedItem } from "@/lib/drag";
import {
  focusAfterRemoval,
  focusBookmark,
  focusedBookmark,
  focusedSection,
  focusSection,
  focusSections,
} from "@/lib/focus";
import type { Locale } from "@/lib/locales";
import { errorText, messages } from "@/lib/messages";
import { ACTION_BUTTON, FIELD, KEY, QUIET_BUTTON } from "@/lib/styles";
import type { Account, Bookmark, Folder, Section } from "@/lib/types";
import { useBookmarks } from "@/lib/use-bookmarks";
import { useDebounced } from "@/lib/use-debounced";
import { useRemoval } from "@/lib/use-removal";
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
  const removal = useRemoval();
  const { data: allFolders = initialFolders, mutate: refreshFolders } = useSWR<
    Folder[]
  >("/api/folders", load, { fallbackData: initialFolders });
  const folders = allFolders
    .filter(({ id }) => !removal.hidden.includes(id))
    .map((item) => {
      const parent = allFolders.find(({ id }) => id === item.parentId);
      return parent && removal.hidden.includes(parent.id)
        ? { ...item, parentId: parent.parentId }
        : item;
    });
  const folder = folders.find(({ id }) => id === selected);
  const section =
    folder || selected === "all" || selected === "none" ? selected : "all";
  const list = useBookmarks(section, query);
  const bookmarks = list.bookmarks.filter(
    ({ id }) => !removal.hidden.includes(id),
  );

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
      await removal.finish();
      await change();
    } catch (error) {
      setNotice(errorText(texts, error instanceof ApiError ? error.code : ""));
    }
    await refresh();
  };

  const saveBookmark = async (
    bookmark: Bookmark | undefined,
    values: BookmarkValues,
  ) => {
    setNotice("");
    await removal.finish();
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
    await removal.finish();
    if (edited) {
      await send("PATCH", `/api/folders/${edited.id}`, values);
      await refresh();
    } else {
      const { data } = await send<Folder>("POST", "/api/folders", values);
      await refreshFolders();
      select(data.id);
    }
  };

  /** Deletes an item after the time during which the user can return it. */
  const remove = (id: string, path: string, onUndo: () => void) =>
    removal.start({
      id,
      onUndo,
      onCommit: async () => {
        try {
          await send("DELETE", path);
        } catch (error) {
          setNotice(
            errorText(texts, error instanceof ApiError ? error.code : ""),
          );
        }
        await refresh();
      },
    });

  const removeBookmark = ({ id }: Bookmark) => {
    const moveFocus = focusAfterRemoval(id);
    remove(id, `/api/bookmarks/${id}`, () =>
      setTimeout(() => focusBookmark(id)),
    );
    setTimeout(moveFocus);
  };

  const removeFolder = ({ id, parentId }: Folder) => {
    const next = parentId ?? "all";
    remove(id, `/api/folders/${id}`, () => {
      select(id);
      setTimeout(() => focusSection(id));
    });
    select(next);
    setTimeout(() => focusSection(next));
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
    const bookmark = bookmarks.find(({ id }) => id === focusedBookmark());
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
    onUndo: removal.undo,
    onShowSections: () => {
      setIsTreeOpen(true);
      setTimeout(focusSections);
    },
    onEscape: () => setSearch(""),
    onShowHelp: () => setForm({ kind: "shortcuts" }),
  });

  const isEmpty = bookmarks.length === 0 && !list.hasError;
  const isLibraryEmpty =
    isEmpty && !list.isLoading && !query && section === "all";

  const menu = (
    <AccountMenu
      locale={locale}
      account={account}
      accountUrl={accountUrl}
      onSignOut={removal.finish}
    />
  );

  const addButton = (
    <button
      type="button"
      onClick={() => setForm({ kind: "bookmark" })}
      className={ACTION_BUTTON}
    >
      <Icon name="add" />
      {texts.add}
      <kbd
        aria-hidden="true"
        className="font-sans text-xs font-normal opacity-70"
      >
        N
      </kbd>
    </button>
  );

  const tree = (
    <>
      <div className="flex flex-col gap-px">
        <SectionButton
          section="all"
          icon="all"
          label={texts.all}
          isCurrent={!query && section === "all"}
          onSelect={() => select("all")}
        />
        <SectionButton
          section="none"
          icon="bookmark"
          label={texts.noFolder}
          isCurrent={!query && section === "none"}
          onSelect={() => select("none")}
          onDropItem={(item) => drop(item, null)}
        />
      </div>
      <div className="mt-5 mb-1 flex items-center justify-between pl-2">
        <h2 className="text-xs font-semibold tracking-normal text-muted">
          {texts.folders}
        </h2>
        <IconButton
          icon="add"
          label={folder ? texts.subfolder : texts.newFolder}
          onClick={() => setForm({ kind: "folder" })}
        />
      </div>
      <FolderTree
        folders={folders}
        section={query ? "" : section}
        onSelect={select}
        onDropItem={drop}
      />
      {folders.length === 0 && (
        <button
          type="button"
          onClick={() => setForm({ kind: "folder" })}
          className={`self-start ${QUIET_BUTTON}`}
        >
          {texts.newFolder}
        </button>
      )}
    </>
  );

  const tools = (
    <>
      <a href={DOWNLOAD_URL} className={QUIET_BUTTON}>
        <Icon name="download" />
        {messages[locale].download}
      </a>
      <button
        type="button"
        aria-keyshortcuts="?"
        onClick={() => setForm({ kind: "shortcuts" })}
        className={QUIET_BUTTON}
      >
        <Icon name="keyboard" />
        {texts.shortcuts}
        <kbd className={`ml-auto ${KEY}`}>?</kbd>
      </button>
    </>
  );

  return (
    <div className="flex min-h-svh text-sm">
      <aside className="sticky top-0 hidden h-svh w-sidebar shrink-0 flex-col border-r border-line bg-hover/40 lg:flex">
        <div className="flex h-bar shrink-0 items-center px-4">
          <Brand locale={locale} />
        </div>
        <nav
          aria-label={texts.folders}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-4"
        >
          {tree}
        </nav>
        <div className="flex flex-col border-t border-line p-2">{tools}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-line bg-background">
          <div className="flex items-center justify-between px-4 pt-3 lg:hidden">
            <Brand locale={locale} />
            {menu}
          </div>
          <div className="flex h-bar items-center gap-2 px-4 ">
            <div className="relative min-w-0 flex-1 lg:max-w-xl">
              <Icon
                name="search"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                data-search
                aria-keyshortcuts="/"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={texts.search}
                aria-label={texts.search}
                maxLength={200}
                className={`peer pl-9 ${FIELD}`}
              />
              <kbd
                aria-hidden="true"
                className={`pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 text-muted peer-focus:hidden peer-placeholder-shown:lg:block ${KEY}`}
              >
                /
              </kbd>
            </div>
            <button
              type="button"
              onClick={() => setForm({ kind: "bookmark" })}
              className={ACTION_BUTTON}
            >
              <Icon name="add" />
              <span className="max-sm:sr-only">{texts.add}</span>
            </button>
            <div className="ml-auto hidden lg:block">{menu}</div>
          </div>
        </header>

        <main className="flex w-full flex-1 flex-col px-1 py-4">
          <div className="px-3 lg:hidden">
            <button
              type="button"
              aria-expanded={isTreeOpen}
              onClick={() => setIsTreeOpen(!isTreeOpen)}
              className="flex h-control w-full pointer-coarse:h-touch items-center gap-2 rounded-control border border-line px-3 outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
            >
              <Icon name="folder" className="text-mark" />
              <span className="truncate font-semibold">{heading}</span>
              <Icon
                name="chevron"
                className={`ml-auto text-muted ${isTreeOpen ? "-rotate-90" : "rotate-90"}`}
              />
            </button>
            {isTreeOpen && (
              <nav
                aria-label={texts.folders}
                className="mt-2 flex flex-col rounded-control border border-line bg-hover/40 p-2"
              >
                {tree}
                <div className="mt-3 flex flex-col border-t border-line pt-2">
                  {tools}
                </div>
              </nav>
            )}
          </div>

          {!query && (folder || !isLibraryEmpty) && (
            <div
              className={`h-10 items-center px-3 ${folder ? "flex" : "hidden lg:flex"}`}
            >
              <h1 className="min-w-0 truncate text-xl max-lg:sr-only">
                {heading}
              </h1>
              {folder && (
                <div className="ml-auto flex">
                  <IconButton
                    icon="edit"
                    label={texts.edit}
                    onClick={() => setForm({ kind: "folder", folder })}
                  />
                  <IconButton
                    icon="remove"
                    label={texts.remove}
                    onClick={() => removeFolder(folder)}
                  />
                </div>
              )}
            </div>
          )}

          {(notice || list.hasError) && (
            <p role="alert" className="mx-3 my-2 text-danger">
              {notice || texts.failed}
            </p>
          )}

          {bookmarks.length > 0 && (
            <ul className="mt-1 flex flex-col gap-px">
              {bookmarks.map((bookmark) => (
                <BookmarkRow
                  key={bookmark.id}
                  bookmark={bookmark}
                  folderName={
                    query || section === "all"
                      ? folders.find(({ id }) => id === bookmark.folderId)?.name
                      : undefined
                  }
                  locale={locale}
                  texts={texts}
                  onEdit={() => setForm({ kind: "bookmark", bookmark })}
                  onRemove={() => removeBookmark(bookmark)}
                />
              ))}
            </ul>
          )}
          {isEmpty && list.isLoading && (
            <p role="status" className="px-3 py-2 text-muted">
              {texts.loading}
            </p>
          )}
          {isEmpty && !list.isLoading && query && (
            <EmptyState
              picture={<Icon name="search" className="size-8" />}
              text={texts.notFound}
            >
              <button
                type="button"
                onClick={() => setSearch("")}
                className={QUIET_BUTTON}
              >
                {texts.clearSearch}
              </button>
            </EmptyState>
          )}
          {isLibraryEmpty && (
            <EmptyState
              picture={<Waves className="size-20" />}
              text={texts.emptyHint}
            >
              {addButton}
              <a
                href={DOWNLOAD_URL}
                className={`max-sm:hidden ${QUIET_BUTTON}`}
              >
                <Icon name="download" />
                {messages[locale].download}
              </a>
            </EmptyState>
          )}
          {isEmpty && !list.isLoading && !query && !isLibraryEmpty && (
            <EmptyState
              picture={<Icon name="folder" className="size-8" />}
              text={texts.emptyFolder}
            >
              {addButton}
            </EmptyState>
          )}

          {list.hasMore && (
            <button
              type="button"
              disabled={list.isValidating}
              onClick={list.showMore}
              className={`mx-auto mt-3 ${QUIET_BUTTON}`}
            >
              {texts.more}
            </button>
          )}
        </main>
      </div>

      {removal.canUndo && <UndoNotice texts={texts} onUndo={removal.undo} />}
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
