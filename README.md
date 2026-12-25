# Vada

Bookmark manager with a folder tree and search, available at <https://vada.plotno.by>. The Mac app that saves the open page with a shortcut is in [vada-desktop](https://github.com/rus-inozemtsev/vada-desktop).

## Services

| Service    | Folder | Purpose                                                                         | Knows only                                                  |
| ---------- | ------ | ------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `vada-web` | `web`  | Next.js pages: the landing page at `/` and the bookmark manager at `/app`. Forwards `/api/*` to the API | `VADA_API_URL`, `AUTH_URL`, `PUBLIC_URL`                    |
| `vada-api` | `api`  | Elysia. Stores bookmarks and folders, applies migrations on startup             | `DATABASE_URL`, `AUTH_API_URL`, `AUTH_ISSUER`, `PUBLIC_URL` |
| `vada-pg`  | none   | Postgres. Only the API connects to it                                           | nothing                                                     |

Only `vada-web` has a public domain. The services share no files, so each of them can move to another server: run it there and change the address in the variable.

## Bookmark manager

The bookmark manager at `/app` works without an account and without a connection.

- The bookmarks are in IndexedDB of the browser: `web/lib/changes.ts` holds the rules, `web/lib/database.ts` the storage. After the sign-in they move to the account, and `web/lib/sync.ts` exchanges the changes with `POST /api/sync`.
- The server renders the first screen with the bookmarks of the signed-in user. Without a connection the service worker `web/pwa/sw.js` opens the page `/app/offline/<language>`, which has no user data.
- Each folder has its own address, `/app/<id>`. The addresses do not depend on the language: it comes from the account, then from the cookie `language`, then from the browser.
- Only the parts that change in the browser are client components. `web/components/Workspace.tsx` puts them together on the server.
- The browser can install it as an app. The installed app on Android and Windows accepts pages from the system Share menu.

The Mac app shows the same components: [vada-desktop](https://github.com/rus-inozemtsev/vada-desktop) builds them from `web/components` and `web/lib` and replaces only the files that keep the bookmarks. After a change here run `bun run check` in both repositories.

A website cannot open a link in a chosen browser or react to keys outside its window. The Mac app does both.

## Keyboard

Every action of the bookmark manager has a key. The list opens with `?` and is defined in `web/lib/use-shortcuts.ts`. Moving an item to another folder works in its edit form, which opens with `E`.

## Sign-in

Accounts belong to [plotno-auth](https://github.com/rus-inozemtsev/plotno-auth).

- The website uses the session cookie of `*.plotno.by`. The API checks it with a request to the auth API.
- Applications send an access token in the `Authorization: Bearer` header. The API checks its signature with the public keys of the auth API.

## API

| Request                     | Action                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| `GET /api/me`               | Identifier, name, email and language of the user                                                                        |
| `POST /api/language`        | Changes the language of the account: `language`                                                   |
| `POST /api/sign-out`        | Ends the session on all sites of `*.plotno.by`                                                    |
| `GET /api/folders`          | All folders of the user                                                                           |
| `POST /api/folders`         | Creates a folder: `name`, `parentId`                                                              |
| `PATCH /api/folders/:id`    | Renames or moves a folder                                                                         |
| `DELETE /api/folders/:id`   | Deletes a folder. Its contents move one level up                                                  |
| `GET /api/bookmarks`        | Bookmarks, newest first. Filters: `folder` (an id or `none`), `q`, `offset`                       |
| `POST /api/bookmarks`       | Saves an address: `url`, `title`, `folderId`. Answers 201, or 200 if the address is saved already |
| `PATCH /api/bookmarks/:id`  | Changes a bookmark                                                                                |
| `DELETE /api/bookmarks/:id` | Deletes a bookmark                                                                                |
| `POST /api/sync`            | Saves the changes of a device and answers with all folders and bookmarks                          |

### Synchronization

An application with its own copy of the bookmarks sends its changes to `POST /api/sync`: `folders`, `bookmarks`, `deletedFolders` and `deletedBookmarks`. It creates the identifiers itself, as UUIDs.

- An optional `userId` protects the data of one user from another: the service answers 409 if the request belongs to a different account.
- A repeated request changes nothing.
- `folderOrigins` and `bookmarkOrigins` describe the changed and deleted items: `base` is the item after the last exchange, `version` is an identifier of the current version, `sent` has the versions that the device has replaced since then, and `isReturned` marks a deleted item that the user has returned. The service remembers the latest versions of each item, so a repeated request does not replace a later change. Without origins the latest request wins.
- An edited item stays if another device has deleted it.
- Changes of different fields are joined. If two devices give a bookmark different values, both versions stay as separate bookmarks. If they give a folder different names, both folders stay, and the contents are in the first one. The latest move of a folder wins.
- A new folder joins an existing one with the same name and parent. A new bookmark is left out if its address is saved already.
- The answer has the full state, and the application puts it in place of its copy.
- The answer also has `revision`, a hash of the full state. An application whose copy has no changes can send it back. If the state is still the same, the answer has only `revision` and `isUnchanged`, and the application keeps its copy.

## Run locally

1. Copy `.env.example` to `.env`.
2. Start the services and open <http://localhost:3200>:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build
```

## Checks

Install the pre-commit hook once. It runs the linter, the formatter and the type checker of Bun in `api` and in `web`:

```bash
bun install
```

Run the same checks by hand:

```bash
bun run check
```

The tests of the API need an empty Postgres database:

```bash
DATABASE_URL=postgres://user:password@localhost:5432/test bun test
```

The rules of the local bookmarks have tests in `web`:

```bash
bun test
```

## License

[PolyForm Strict License 1.0.0](LICENSE) with [additional permissions](ADDITIONAL-PERMISSIONS.md).

## Deployment

Compose `vada` in Dokploy, project plotno.by, branch `main`. A push to `main` deploys the service through a GitHub webhook. The variables are described in `.env.example`.
