/**
 * @see https://bun.sh/docs/test
 * @see https://elysiajs.com/patterns/unit-test.html
 * @see https://github.com/panva/jose/blob/main/docs/jwt/sign/classes/SignJWT.md
 */
import { afterAll, beforeAll, expect, test } from "bun:test";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

const ORIGIN = "https://vada.test";
const ISSUER = "https://auth.test/api/auth";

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
process.env.AUTH_ISSUER = ISSUER;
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
function signToken(audience: string, typ = "at+jwt") {
  return new SignJWT({ azp: "vada-desktop" })
    .setProtectedHeader({ alg: "EdDSA", kid: "k", typ })
    .setSubject("tokenuser")
    .setIssuer(ISSUER)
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
