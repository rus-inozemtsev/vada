# vada

Bookmark manager with a folder tree and search, available at <https://vada.plotno.by>. The Mac app that saves the open page with a shortcut is in [vada-desktop](https://github.com/rus-inozemtsev/vada-desktop).

## Services

| Service    | Folder | Purpose                                                                         | Knows only                                                  |
| ---------- | ------ | ------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `vada-web` | `web`  | Next.js pages: the landing page and the bookmarks. Forwards `/api/*` to the API | `VADA_API_URL`, `AUTH_URL`, `PUBLIC_URL`                    |
| `vada-api` | `api`  | Elysia. Stores bookmarks and folders, applies migrations on startup             | `DATABASE_URL`, `AUTH_API_URL`, `AUTH_ISSUER`, `PUBLIC_URL` |
| `vada-pg`  | none   | Postgres. Only the API connects to it                                           | nothing                                                     |

Only `vada-web` has a public domain. The services share no files, so each of them can move to another server: run it there and change the address in the variable.

## Keyboard

Every action of the bookmark manager has a key. The list opens with `?` and is defined in `web/lib/use-shortcuts.ts`. Moving an item to another folder works in its edit form, which opens with `E`.

## Sign-in

Accounts belong to [plotno-auth](https://github.com/rus-inozemtsev/plotno-auth).

- The website uses the session cookie of `*.plotno.by`. The API checks it with a request to the auth API.
- Applications send an access token in the `Authorization: Bearer` header. The API checks its signature with the public keys of the auth API.

## API

| Request                     | Action                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| `GET /api/me`               | Name and email of the user                                                                        |
| `POST /api/sign-out`        | Ends the session on all sites of `*.plotno.by`                                                    |
| `GET /api/folders`          | All folders of the user                                                                           |
| `POST /api/folders`         | Creates a folder: `name`, `parentId`                                                              |
| `PATCH /api/folders/:id`    | Renames or moves a folder                                                                         |
| `DELETE /api/folders/:id`   | Deletes a folder. Its contents move one level up                                                  |
| `GET /api/bookmarks`        | Bookmarks, newest first. Filters: `folder` (an id or `none`), `q`, `offset`                       |
| `POST /api/bookmarks`       | Saves an address: `url`, `title`, `folderId`. Answers 201, or 200 if the address is saved already |
| `PATCH /api/bookmarks/:id`  | Changes a bookmark                                                                                |
| `DELETE /api/bookmarks/:id` | Deletes a bookmark                                                                                |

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

## Deployment

Compose `vada` in Dokploy, project plotno.by, branch `main`. A push to `main` deploys the service through a GitHub webhook. The variables are described in `.env.example`.
