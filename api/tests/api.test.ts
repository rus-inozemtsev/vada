/**
 * @see https://bun.sh/docs/test
 * @see https://elysiajs.com/patterns/unit-test.html
 * @see https://github.com/panva/jose/blob/main/docs/jwt/sign/classes/SignJWT.md
 */
import { afterAll, beforeAll, expect, test } from "bun:test";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

const ORIGIN = "https://vada.test";
const ISSUER = "https://account.test/api/auth";
const PREVIOUS_ISSUER = "https://auth.test/api/auth";

const { publicKey, privateKey } = await generateKeyPair("EdDSA");

/** Auth API that knows one session and one public key. */
const authServer = Bun.serve({
  port: 0,
  routes: {
    "/api/auth/jwks": async () =>
      Response.json({
        keys: [{ ...(await exportJWK(publicKey)), kid: "k", alg: "EdDSA" }],
      }),
    "/api/auth/get-session": (request) => {
      const user = request.headers.get("cookie")?.match(/session=(\w+)/)?.[1];
      return Response.json(
        user
          ? {
              user: {
                id: user,
                name: "Ann",
                email: "a@a.test",
                language: "be",
              },
            }
          : null,
      );
    },
    "/api/auth/update-user": async (request) =>
      new Response("{}", {
        status: (await request.json()).language === "ru" ? 200 : 400,
        headers: { "set-cookie": "data=ru" },
      }),
    "/api/auth/sign-out": (request) =>
      new Response("{}", {
        status: request.headers.get("origin") === ORIGIN ? 200 : 403,
        headers: [
          ["set-cookie", "session=; Max-Age=0"],
          ["set-cookie", "data=; Max-Age=0"],
        ],
      }),
  },
});

process.env.AUTH_API_URL = authServer.url.href;
process.env.AUTH_ISSUER = `${ISSUER}, ${PREVIOUS_ISSUER}`;
process.env.PUBLIC_URL = ORIGIN;

const { app } = await import("../src/app");
const { db } = await import("../src/db/client");

/** Sends a request to the application on behalf of a user of the website. */
async function call(
  user: string,
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {
    cookie: `session=${user}`,
    origin: ORIGIN,
  },
) {
  const response = await app.handle(
    new Request(`${ORIGIN}/api${path}`, {
      method,
      headers: { "content-type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

/** Signs an access token. */
function signToken(audience: string, typ = "at+jwt", issuer = ISSUER) {
  return new SignJWT({ azp: "vada-desktop" })
    .setProtectedHeader({ alg: "EdDSA", kid: "k", typ })
    .setSubject("tokenuser")
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime("5m")
    .sign(privateKey);
}

beforeAll(() => migrate(db, { migrationsFolder: "drizzle" }));
afterAll(() => authServer.stop(true));

test("rejects requests without a user", async () => {
  expect((await call("", "GET", "/folders", undefined, {})).status).toBe(401);
});

test("rejects a cookie on a change from another origin", async () => {
  const headers = { cookie: "session=a", origin: "https://other.test" };
  const body = { url: "https://a.test" };
  expect((await call("a", "POST", "/bookmarks", body, headers)).status).toBe(
    401,
  );
});

test("accepts only access tokens issued for this service", async () => {
  const send = async (token: string) =>
    (
      await call("", "GET", "/bookmarks", undefined, {
        authorization: `Bearer ${token}`,
      })
    ).status;
  expect(await send(await signToken(ORIGIN))).toBe(200);
  expect(await send(await signToken("https://other.test"))).toBe(401);
  expect(await send(await signToken(ORIGIN, "JWT"))).toBe(401);
  expect(await send("garbage")).toBe(401);
  expect(await send(await signToken(ORIGIN, "at+jwt", PREVIOUS_ISSUER))).toBe(
    200,
  );
  expect(
    await send(
      await signToken(ORIGIN, "at+jwt", "https://other.test/api/auth"),
    ),
  ).toBe(401);
});

test("saves an address once and only web addresses", async () => {
  const user = `u${Date.now()}`;
  const first = await call(user, "POST", "/bookmarks", {
    url: "https://example.com",
    title: "Example",
  });
  expect(first.status).toBe(201);
  const second = await call(user, "POST", "/bookmarks", {
    url: "https://example.com/",
  });
  expect(second.status).toBe(200);
  expect(second.body.id).toBe(first.body.id);
  const bad = await call(user, "POST", "/bookmarks", {
    url: "javascript:alert(1)",
  });
  expect(bad.status).toBe(422);
});

test("searches by all words and treats wildcards as text", async () => {
  const user = `s${Date.now()}`;
  await call(user, "POST", "/bookmarks", {
    url: "https://a.test/льон",
    title: "Белы Лён 100%",
  });
  await call(user, "POST", "/bookmarks", {
    url: "https://b.test",
    title: "Чырвоны мак",
  });
  const find = async (q: string) =>
    (await call(user, "GET", `/bookmarks?q=${encodeURIComponent(q)}`)).body
      .items.length;
  expect(await find("лён a.test")).toBe(1);
  expect(await find("лён b.test")).toBe(0);
  expect(await find("%")).toBe(1);
  expect(await find("")).toBe(2);
});

test("keeps the tree valid and isolated between users", async () => {
  const user = `t${Date.now()}`;
  const create = async (name: string, parentId: string | null) =>
    (await call(user, "POST", "/folders", { name, parentId })).body.id;
  const top = await create("top", null);
  const middle = await create("middle", top);
  const bottom = await create("bottom", middle);
  const move = await call(user, "PATCH", `/folders/${top}`, {
    parentId: bottom,
  });
  expect(move.status).toBe(409);
  const foreign = await call("other", "POST", "/bookmarks", {
    url: "https://x.test",
    folderId: top,
  });
  expect(foreign.status).toBe(404);
  expect((await call("other", "DELETE", `/folders/${top}`)).status).toBe(404);

  await call(user, "POST", "/bookmarks", {
    url: "https://m.test",
    folderId: middle,
  });
  expect((await call(user, "DELETE", `/folders/${middle}`)).status).toBe(204);
  const list = await call(user, "GET", `/bookmarks?folder=${top}`);
  expect(list.body.items).toHaveLength(1);
  const tree = await call(user, "GET", "/folders");
  expect(
    tree.body.find((folder: { id: string }) => folder.id === bottom).parentId,
  ).toBe(top);
});

test("edits and deletes a bookmark", async () => {
  const user = `e${Date.now()}`;
  const { body } = await call(user, "POST", "/bookmarks", {
    url: "https://e.test/1",
    title: "One",
  });
  await call(user, "POST", "/bookmarks", { url: "https://e.test/2" });
  const path = `/bookmarks/${body.id}`;
  expect(
    (await call(user, "PATCH", path, { url: "https://e.test/2" })).status,
  ).toBe(409);
  const renamed = await call(user, "PATCH", path, { title: " " });
  expect(renamed.body.title).toBe("https://e.test/1");
  expect((await call(user, "DELETE", path)).status).toBe(204);
  expect((await call(user, "DELETE", path)).status).toBe(404);
});

test("returns the user and passes on the cookies of the sign-out", async () => {
  const me = await call("a", "GET", "/me");
  expect(me.body).toEqual({
    id: "a",
    name: "Ann",
    email: "a@a.test",
    language: "be",
  });
  const response = await app.handle(
    new Request(`${ORIGIN}/api/sign-out`, {
      method: "POST",
      headers: { cookie: "session=a", origin: ORIGIN },
    }),
  );
  expect(response.status).toBe(204);
  expect(response.headers.getSetCookie()).toHaveLength(2);
  const foreign = await call("a", "POST", "/sign-out", undefined, {
    cookie: "session=a",
    origin: "https://other.test",
  });
  expect(foreign.status).toBe(401);
});

test("changes the language of the account", async () => {
  const send = (language: string) =>
    call("a", "POST", "/language", { language });
  expect((await send("ru")).status).toBe(204);
  expect((await send("de")).status).toBe(422);
});

test("keeps the data of a device out of another account", async () => {
  const user = `o${Date.now()}`;
  const send = (userId: string) =>
    call(user, "POST", "/sync", {
      userId,
      folders: [],
      bookmarks: [],
      deletedFolders: [],
      deletedBookmarks: [],
    });
  expect((await send(user)).status).toBe(200);
  expect((await send("other")).status).toBe(409);
});

test("merges the bookmarks of a device without losses and duplicates", async () => {
  const user = `d${Date.now()}`;
  const id = () => crypto.randomUUID();
  const sync = (changes: object, owner = user) =>
    call(owner, "POST", "/sync", {
      folders: [],
      bookmarks: [],
      deletedFolders: [],
      deletedBookmarks: [],
      ...changes,
    });
  const { body: work } = await call(user, "POST", "/folders", {
    name: "Work",
    parentId: null,
  });
  await call(user, "POST", "/bookmarks", {
    url: "https://same.test",
    title: "Saved on the website",
  });

  const [localWork, inner, bookmark] = [id(), id(), id()];
  const changes = {
    folders: [
      { id: inner, parentId: localWork, name: "Inner" },
      { id: localWork, parentId: null, name: "Work" },
    ],
    bookmarks: [
      {
        id: bookmark,
        folderId: inner,
        url: "https://new.test",
        title: "New",
        createdAt: 1_000,
      },
      {
        id: id(),
        folderId: localWork,
        url: "https://same.test/",
        title: "Saved on the device",
        createdAt: 2_000,
      },
      {
        id: id(),
        folderId: null,
        url: "javascript:alert(1)",
        title: "",
        createdAt: 3_000,
      },
    ],
  };
  const first = await sync(changes);
  expect(first.status).toBe(200);
  expect(first.body.folders).toEqual([
    { id: inner, parentId: work.id, name: "Inner" },
    { id: work.id, parentId: null, name: "Work" },
  ]);
  expect(first.body.bookmarks).toHaveLength(2);
  expect(first.body.bookmarks[0].title).toBe("Saved on the website");
  expect(first.body.bookmarks[0].folderId).toBe(work.id);
  expect(first.body.bookmarks[1]).toEqual({
    id: bookmark,
    folderId: inner,
    url: "https://new.test/",
    title: "New",
    createdAt: 1_000,
  });
  expect((await sync(changes)).body).toEqual(first.body);

  const foreign = await sync(changes, `${user}x`);
  expect(foreign.body.bookmarks).toHaveLength(2);
  expect(foreign.body.folders).toHaveLength(2);
  expect(foreign.body.folders[0].id).not.toBe(inner);
  expect((await sync({})).body).toEqual(first.body);

  const cycle = await sync({
    folders: [{ id: work.id, parentId: inner, name: "Job" }],
  });
  expect(cycle.body.folders).toContainEqual({
    id: work.id,
    parentId: null,
    name: "Job",
  });

  const last = await sync({
    deletedFolders: [inner],
    deletedBookmarks: [first.body.bookmarks[0].id],
  });
  expect(last.body.folders).toHaveLength(1);
  expect(last.body.bookmarks).toHaveLength(1);
  expect(last.body.bookmarks[0].folderId).toBe(work.id);
});

/** Creates a user whose devices exchange changes with their origins. */
function createDevices() {
  const user = `c${crypto.randomUUID()}`;
  const sync = async (changes: object) => {
    const { status, body } = await call(user, "POST", "/sync", {
      folders: [],
      bookmarks: [],
      deletedFolders: [],
      deletedBookmarks: [],
      ...changes,
    });
    expect(status).toBe(200);
    return body;
  };
  const createFolder = async (name: string, parentId: string | null = null) =>
    (await call(user, "POST", "/folders", { name, parentId })).body;
  const createBookmark = async (folderId: string | null = null) => {
    const { body } = await call(user, "POST", "/bookmarks", {
      url: "https://a.test/",
      title: "Old",
      folderId,
    });
    return { ...body, createdAt: Date.parse(body.createdAt) };
  };
  return { sync, createFolder, createBookmark };
}

/** Describes the first change of an item on a device. */
const originOf = <T extends { id: string }>(base: T) => ({
  id: base.id,
  base,
  version: crypto.randomUUID(),
  sent: [] as { id: string; item: T }[],
  isReturned: false,
});

/** Describes the next change of an item on the same device. */
const replaceVersion = <T extends { id: string }>(
  origin: ReturnType<typeof originOf<T>>,
  item: T,
) => ({
  ...origin,
  version: crypto.randomUUID(),
  sent: [...origin.sent, { id: origin.version, item }],
});

test("keeps an edited bookmark that another device deletes", async () => {
  const { sync, createBookmark } = createDevices();
  const base = await createBookmark();
  const edited = { ...base, title: "New" };
  await sync({ bookmarks: [edited], bookmarkOrigins: [originOf(base)] });
  const later = await sync({
    deletedBookmarks: [base.id],
    bookmarkOrigins: [originOf(base)],
  });
  expect(later.bookmarks).toEqual([edited]);

  const gone = await sync({
    deletedBookmarks: [base.id],
    bookmarkOrigins: [originOf(edited)],
  });
  expect(gone.bookmarks).toEqual([]);
  const newest = { ...edited, title: "Newest" };
  const back = await sync({
    bookmarks: [newest],
    bookmarkOrigins: [originOf(edited)],
  });
  expect(back.bookmarks).toEqual([newest]);
});

test("joins changes of different fields and keeps both versions of one field", async () => {
  const { sync, createFolder, createBookmark } = createDevices();
  const base = await createBookmark();
  const folder = await createFolder("Work");
  const bookmarkOrigins = [originOf(base)];
  await sync({ bookmarks: [{ ...base, title: "First" }], bookmarkOrigins });
  const moved = { ...base, folderId: folder.id };
  const joined = await sync({
    bookmarks: [moved],
    bookmarkOrigins: [originOf(base)],
  });
  expect(joined.bookmarks).toEqual([{ ...moved, title: "First" }]);

  const origin = originOf(base);
  const second = { ...base, title: "Second" };
  const changes = { bookmarks: [second], bookmarkOrigins: [origin] };
  const both = await sync(changes);
  expect(both.bookmarks).toHaveLength(2);
  expect(both.bookmarks).toContainEqual({ ...moved, title: "First" });
  expect(both.bookmarks).toContainEqual({
    ...second,
    id: expect.any(String),
    folderId: folder.id,
  });
  expect((await sync(changes)).bookmarks).toHaveLength(2);

  const third = { ...base, title: "Third" };
  const repeated = await sync({
    bookmarks: [third],
    bookmarkOrigins: [replaceVersion(origin, second)],
  });
  const titles = repeated.bookmarks.map(
    (item: { title: string }) => item.title,
  );
  expect(titles.sort()).toEqual(["First", "Third"]);
});

test("does not take a lost answer for a change of another device", async () => {
  const { sync, createBookmark } = createDevices();
  const base = await createBookmark();
  const first = { ...base, title: "First" };
  const firstOrigin = originOf(base);
  await sync({ bookmarks: [first], bookmarkOrigins: [firstOrigin] });
  const second = { ...base, title: "Second" };
  const secondOrigin = replaceVersion(firstOrigin, first);
  const next = await sync({
    bookmarks: [second],
    bookmarkOrigins: [secondOrigin],
  });
  expect(next.bookmarks).toEqual([second]);
  const revertedOrigin = replaceVersion(secondOrigin, second);
  const reverted = await sync({
    bookmarks: [base],
    bookmarkOrigins: [revertedOrigin],
  });
  expect(reverted.bookmarks).toEqual([base]);
  const empty = await sync({
    deletedBookmarks: [base.id],
    bookmarkOrigins: [replaceVersion(revertedOrigin, base)],
  });
  expect(empty.bookmarks).toEqual([]);
});

test("keeps a later change when a device repeats a lost request", async () => {
  const { sync, createBookmark } = createDevices();
  const base = await createBookmark();
  const first = { ...base, title: "First" };
  const lost = { bookmarks: [first], bookmarkOrigins: [originOf(base)] };
  await sync(lost);
  const later = { ...base, title: "Later" };
  await sync({ bookmarks: [later], bookmarkOrigins: [originOf(first)] });
  expect((await sync(lost)).bookmarks).toEqual([later]);
});

test("adds a new bookmark with an address that another one no longer has", async () => {
  const { sync, createBookmark } = createDevices();
  const base = await createBookmark();
  const changed = { ...base, url: "https://b.test/" };
  const added = { ...base, id: crypto.randomUUID() };
  const answer = await sync({
    bookmarks: [changed, added],
    bookmarkOrigins: [originOf(base), { ...originOf(added), base: null }],
  });
  expect(answer.bookmarks).toHaveLength(2);
  expect(answer.bookmarks).toContainEqual(changed);
  expect(answer.bookmarks).toContainEqual(added);
});

test("keeps a new folder apart from a renamed one with the same old name", async () => {
  const { sync, createFolder } = createDevices();
  const folder = await createFolder("Work");
  const added = { id: crypto.randomUUID(), parentId: null, name: "Work" };
  const renamed = { ...folder, name: "Archive" };
  const answer = await sync({
    folders: [renamed, added],
    folderOrigins: [originOf(folder), { ...originOf(added), base: null }],
  });
  expect(answer.folders).toHaveLength(2);
  expect(answer.folders).toContainEqual(renamed);
  expect(answer.folders).toContainEqual(added);
});

test("leaves out a request that arrives after a later one", async () => {
  const { sync, createBookmark } = createDevices();
  const base = await createBookmark();
  const origin = originOf(base);
  const first = { ...base, title: "First" };
  const second = { ...base, title: "Second" };
  await sync({
    bookmarks: [second],
    bookmarkOrigins: [replaceVersion(origin, first)],
  });
  const answer = await sync({ bookmarks: [first], bookmarkOrigins: [origin] });
  expect(answer.bookmarks).toEqual([second]);
});

test("adds a deleted bookmark that the user returns", async () => {
  const { sync, createBookmark } = createDevices();
  const base = await createBookmark();
  const origin = originOf(base);
  await sync({ deletedBookmarks: [base.id], bookmarkOrigins: [origin] });
  const answer = await sync({
    bookmarks: [base],
    bookmarkOrigins: [
      { ...origin, version: crypto.randomUUID(), isReturned: true },
    ],
  });
  expect(answer.bookmarks).toEqual([base]);
});

test("moves folders in an order that makes a cycle for a moment", async () => {
  const { sync, createFolder } = createDevices();
  const outer = await createFolder("Outer");
  const inner = await createFolder("Inner", outer.id);
  const folders = [
    { ...outer, parentId: inner.id },
    { ...inner, parentId: null },
  ];
  const answer = await sync({
    folders,
    folderOrigins: [originOf(outer), originOf(inner)],
  });
  expect(answer.folders).toHaveLength(2);
  expect(answer.folders).toContainEqual(folders[0]);
  expect(answer.folders).toContainEqual(folders[1]);
});

test("keeps a renamed folder with its contents when another device deletes it", async () => {
  const { sync, createFolder, createBookmark } = createDevices();
  const top = await createFolder("Top");
  const folder = await createFolder("Work", top.id);
  const bookmark = await createBookmark(folder.id);
  const renamed = { ...folder, name: "Job" };
  await sync({ folders: [renamed], folderOrigins: [originOf(folder)] });
  const deletion = {
    bookmarks: [{ ...bookmark, folderId: top.id }],
    bookmarkOrigins: [originOf(bookmark)],
    deletedFolders: [folder.id],
  };
  const kept = await sync({ ...deletion, folderOrigins: [originOf(folder)] });
  expect(kept.folders).toContainEqual(renamed);
  expect(kept.bookmarks).toEqual([bookmark]);

  const gone = await sync({ ...deletion, folderOrigins: [originOf(renamed)] });
  expect(gone.folders).toEqual([top]);
  expect(gone.bookmarks).toEqual([{ ...bookmark, folderId: top.id }]);

  const back = await sync({
    folders: [{ ...renamed, name: "Office" }],
    folderOrigins: [originOf(renamed)],
  });
  expect(back.folders).toContainEqual({ ...renamed, name: "Office" });
});

test("does not return a deleted bookmark that was only in a deleted folder", async () => {
  const { sync, createFolder, createBookmark } = createDevices();
  const folder = await createFolder("Work");
  const bookmark = await createBookmark(folder.id);
  await sync({
    deletedBookmarks: [bookmark.id],
    bookmarkOrigins: [originOf(bookmark)],
  });
  const answer = await sync({
    bookmarks: [{ ...bookmark, folderId: null }],
    bookmarkOrigins: [originOf(bookmark)],
    deletedFolders: [folder.id],
    folderOrigins: [originOf(folder)],
  });
  expect(answer).toMatchObject({ folders: [], bookmarks: [] });
});

test("deletes a bookmark whose folder was deleted elsewhere", async () => {
  const { sync, createFolder, createBookmark } = createDevices();
  const folder = await createFolder("Work");
  const bookmark = await createBookmark(folder.id);
  await sync({ deletedFolders: [folder.id] });
  const answer = await sync({
    deletedBookmarks: [bookmark.id],
    bookmarkOrigins: [originOf(bookmark)],
  });
  expect(answer.bookmarks).toEqual([]);
});

test("keeps both names of a folder that was renamed twice", async () => {
  const { sync, createFolder } = createDevices();
  const folder = await createFolder("Work");
  await sync({
    folders: [{ ...folder, name: "Job" }],
    folderOrigins: [originOf(folder)],
  });
  const origin = originOf(folder);
  const changes = {
    folders: [{ ...folder, name: "Office" }],
    folderOrigins: [origin],
  };
  const answer = await sync(changes);
  expect(answer.folders).toEqual([
    { ...folder, name: "Job" },
    { id: expect.any(String), parentId: null, name: "Office" },
  ]);
  expect(await sync(changes)).toEqual(answer);
});

test("answers with the format of its errors to requests that it does not read", async () => {
  const folder = JSON.stringify({ name: "Work", parentId: null });
  for (const [type, body] of [
    ["text/plain", folder],
    ["application/octet-stream", folder],
    ["application/json", "{"],
    ["multipart/form-data; boundary=x", "abc"],
  ] as const) {
    const response = await app.handle(
      new Request(`${ORIGIN}/api/folders`, {
        method: "POST",
        headers: {
          "content-type": type,
          cookie: "session=errors",
          origin: ORIGIN,
        },
        body,
      }),
    );
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ error: "invalid_request" });
  }
  expect(await call("errors", "GET", "/unknown")).toEqual({
    status: 404,
    body: { error: "not_found" },
  });
  expect(await call("errors", "HEAD", "/folders")).toEqual({
    status: 200,
    body: null,
  });
});

test("rejects a change without known fields", async () => {
  const { createFolder } = createDevices();
  const folder = await createFolder("Work");
  for (const path of [`/folders/${folder.id}`, `/bookmarks/${folder.id}`]) {
    for (const change of [{}, { unknown: 1 }]) {
      expect(await call("errors", "PATCH", path, change)).toEqual({
        status: 422,
        body: { error: "invalid_request" },
      });
    }
  }
});

test("leaves the library out of the answer if the device has the same one", async () => {
  const { sync, createFolder, createBookmark } = createDevices();
  const folder = await createFolder("Work");
  const bookmark = await createBookmark(folder.id);
  const { revision, ...library } = await sync({});
  expect(library).toEqual({ folders: [folder], bookmarks: [bookmark] });
  const same = await sync({ revision });
  expect(same).toEqual({ revision, isUnchanged: true });

  const edited = { ...bookmark, title: "New" };
  await sync({ bookmarks: [edited], bookmarkOrigins: [originOf(bookmark)] });
  const changed = await sync({ revision });
  expect(changed).toMatchObject({ folders: [folder], bookmarks: [edited] });
  expect(changed.revision).not.toBe(revision);

  await sync({
    deletedBookmarks: [bookmark.id],
    bookmarkOrigins: [originOf(edited)],
  });
  const smaller = await sync({ revision: changed.revision });
  expect(smaller).toMatchObject({ folders: [folder], bookmarks: [] });

  const other = await createDevices().sync({ revision: smaller.revision });
  expect(other).toMatchObject({ folders: [], bookmarks: [] });
});
