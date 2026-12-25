/**
 * @see https://bun.com/docs/test/writing-tests
 */
import { expect, test } from "bun:test";
import {
  acceptAnswer,
  connectAccount,
  deleteBookmark,
  deleteFolder,
  describeChanges,
  EMPTY_DATA,
  hasChanges,
  type LocalData,
  recordOrigins,
  restore,
  saveBookmark,
  saveFolder,
  selectFolder,
} from "@/lib/changes";

const ann = { id: "ann", name: "Ann", email: null };
const bob = { id: "bob", name: "Bob", email: null };

/** Adds a bookmark with the given identifier. */
const add = (
  data: LocalData,
  id: string,
  url: string,
  folderId: string | null = null,
) => saveBookmark(data, { url, title: "", folderId }, { id, createdAt: 1 });

/** Creates an answer of the service with the given contents. */
const answerOf = ({ folders, bookmarks }: LocalData) => ({
  folders,
  bookmarks,
  revision: "library",
});

/** Creates a chain of three folders with a bookmark in the middle one. */
function createTree(): LocalData {
  const top = saveFolder(EMPTY_DATA, { name: " Top ", parentId: null }, "top");
  const middle = saveFolder(top, { name: "Mid", parentId: "top" }, "middle");
  const bottom = saveFolder(middle, { name: "B", parentId: "middle" }, "low");
  return add(bottom, "a", "https://a.test", "middle");
}

test("checks the address of a bookmark", () => {
  const data = add(EMPTY_DATA, "a", " https://a.test ");
  expect(data.bookmarks[0]).toMatchObject({
    url: "https://a.test/",
    title: "https://a.test/",
  });
  expect(() => add(data, "b", "https://a.test/")).toThrow("bookmark_exists");
  expect(() => add(data, "b", "javascript:alert(1)")).toThrow("invalid_url");
  expect(() => add(data, "b", "https://b.test", "no")).toThrow("rejected");
  expect(add(data, "a", "https://a.test/").bookmarks).toHaveLength(1);
});

test("keeps the tree valid", () => {
  const data = createTree();
  expect(data.folders[0]?.name).toBe("Top");
  expect(() =>
    saveFolder(data, { name: "Top", parentId: "low" }, "top"),
  ).toThrow("rejected");
  const next = deleteFolder(data, "middle");
  expect(next.bookmarks[0]?.folderId).toBe("top");
  expect(next.folders.find(({ id }) => id === "low")?.parentId).toBe("top");
  expect(next.deletedFolders).toEqual(new Set(["middle"]));
});

test("returns deleted items", () => {
  const data = createTree();
  const folder = restore(
    deleteFolder(data, "middle"),
    "middle",
    selectFolder(data, "middle"),
  );
  expect(folder.folders).toHaveLength(3);
  expect(folder.bookmarks).toEqual(data.bookmarks);
  expect(folder.deletedFolders.size).toBe(0);
  const bookmark = restore(deleteBookmark(data, "a"), "a", {
    folders: [],
    bookmarks: data.bookmarks,
  });
  expect(bookmark.bookmarks).toEqual(data.bookmarks);
  expect(bookmark.deletedBookmarks.size).toBe(0);
});

test("keeps changes that are made during an exchange", () => {
  const sent = { ...add(EMPTY_DATA, "a", "https://a.test"), revision: "1" };
  const changed = { ...add(sent, "b", "https://b.test"), revision: "2" };
  expect(acceptAnswer(changed, answerOf(EMPTY_DATA), sent)).toBe(changed);
  const accepted = acceptAnswer(changed, answerOf(changed), changed);
  expect(hasChanges(accepted)).toBe(false);
  expect(accepted.bookmarks).toHaveLength(2);
});

test("moves local bookmarks to an account and does not mix accounts", () => {
  const local = add(EMPTY_DATA, "a", "https://a.test");
  const screen = add(EMPTY_DATA, "b", "https://b.test");
  const data = connectAccount(local, ann, screen);
  expect(data.bookmarks.map(({ id }) => id)).toEqual(["a", "b"]);
  expect(describeChanges(data).bookmarks.map(({ id }) => id)).toEqual(["a"]);
  expect(connectAccount(data, bob, EMPTY_DATA).bookmarks).toHaveLength(0);
  const deleted = deleteBookmark(data, "b");
  expect(connectAccount(deleted, ann, screen).bookmarks).toHaveLength(1);
});

test("keeps the version of the last exchange and the replaced versions", () => {
  const rename = (data: LocalData, title: string) => {
    const [item] = data.bookmarks;
    if (!item) {
      throw new Error("There is no bookmark");
    }
    const next = saveBookmark(data, { ...item, title }, item);
    return recordOrigins(data, next);
  };
  const contents = add(EMPTY_DATA, "a", "https://a.test");
  const synced = { ...EMPTY_DATA, bookmarks: contents.bookmarks };
  const first = rename(synced, "First");
  const second = rename(first, "Second");
  const [origin] = describeChanges(second).bookmarkOrigins;
  expect(origin).toMatchObject({ id: "a", base: synced.bookmarks[0] });
  expect(origin?.sent.map(({ item }) => item.title)).toEqual(["First"]);

  const deleted = recordOrigins(second, deleteBookmark(second, "a"));
  const known = deleted.bookmarkOrigins.get("a");
  expect(known?.base).toEqual(origin?.base ?? null);
  expect(known?.sent.map(({ item }) => item.title)).toEqual([
    "First",
    "Second",
  ]);
  const added = recordOrigins(synced, add(synced, "b", "https://b.test"));
  expect(added.bookmarkOrigins.get("b")?.base).toBeNull();
  expect(
    acceptAnswer(added, answerOf(synced), added).bookmarkOrigins.size,
  ).toBe(0);
});

test("edits one of two bookmarks with the same address", () => {
  const { bookmarks } = add(EMPTY_DATA, "a", "https://a.test");
  const copies = [...bookmarks, ...bookmarks.map((x) => ({ ...x, id: "b" }))];
  const data = { ...EMPTY_DATA, bookmarks: copies };
  const url = "https://a.test/";
  const values = { url, title: "New", folderId: null };
  const next = saveBookmark(data, values, { id: "b", createdAt: 1 });
  expect(next.bookmarks.map(({ title }) => title)).toEqual([url, "New"]);
});

test("marks a returned bookmark and keeps later changes of the contents", () => {
  const folder = { id: "f", parentId: null, name: "Work" };
  const bookmark = {
    id: "a",
    folderId: "f",
    url: "https://a.test/",
    title: "Old",
    createdAt: 1,
  };
  const items = { folders: [folder], bookmarks: [bookmark] };
  const data = {
    ...EMPTY_DATA,
    folders: [],
    bookmarks: [{ ...bookmark, folderId: null, title: "New" }],
  };
  const returned = restore(data, "f", items);
  expect(returned.bookmarks).toEqual([{ ...bookmark, title: "New" }]);
  expect(returned.folderOrigins.get("f")?.isReturned).toBe(true);
  expect(returned.bookmarkOrigins.has("a")).toBe(false);
});

test("sends the revision of the library only for its exact copy", () => {
  const screen = add(EMPTY_DATA, "a", "https://a.test");
  const connected = connectAccount(EMPTY_DATA, ann, screen);
  expect(describeChanges(connected).revision).toBeUndefined();
  const copy = acceptAnswer(connected, answerOf(connected), connected);
  expect(describeChanges(copy).revision).toBe("library");

  const same = acceptAnswer(
    copy,
    { revision: "library", isUnchanged: true },
    copy,
  );
  expect(same.bookmarks).toBe(copy.bookmarks);
  expect(describeChanges(same).revision).toBe("library");
  expect(() =>
    acceptAnswer(copy, { revision: "other", isUnchanged: true }, copy),
  ).toThrow();

  const changed = add(copy, "b", "https://b.test");
  expect(describeChanges(changed).revision).toBeUndefined();
  const reopened = connectAccount(copy, ann, screen);
  expect(describeChanges(reopened).revision).toBe("library");
  const newer = add(EMPTY_DATA, "c", "https://c.test");
  const mixed = connectAccount(copy, ann, newer);
  expect(describeChanges(mixed).revision).toBeUndefined();
  const other = connectAccount(copy, bob, EMPTY_DATA);
  expect(describeChanges(other).revision).toBeUndefined();
});
