# Site

> The Constitution's site: its documentation and its book, rendered from the repository.

The site reads the repository's Markdown as GitHub shows it — the README, `docs/`, `PROJECT.md`'s glossary, `DECISIONS.md` and `CONTRIBUTING.md` — and the book, `packages/book-standard`, through the model, which it builds in memory into a page for each chapter and one for each of its slices, at `/docs/<layer>/<chapter path>:<slice>`, as `/docs/languages/typescript:code`, and prerenders every page into a static site. The README's Documentation section is its sidebar; a link between two files becomes a link between their pages, a paragraph that holds only an [include link](../../CONTRIBUTING.md#change-a-document) becomes the text it links to, and a link to a file the site does not render leads to GitHub.

## Run it

```bash
bun --cwd=apps/docs run run:dev:vite   # the site with live reload, at localhost:3000/v<version>/
bun --cwd=apps/docs run build          # the static site, in apps/docs/.output/public
```

The site builds from its own folder, two levels below the repository's root, where it finds the files it renders. It is served under `/v<version>/`, the version of `@droneey/constitution-book-standard`, as a release ships it; the dev server serves it there too and redirects `/` to it.

### In Docker

```bash
bun --cwd=apps/docs run run:dev:compose        # the site with live reload, on the working tree
bun --cwd=apps/docs run run:prod:compose       # the built site, served as files by static-web-server
docker compose --profile development down      # stops and removes the containers
```

The tasks run `docker compose` from `apps/docs`; run `down` there, or from anywhere with `-f apps/docs/compose.yaml`. Both listen on `127.0.0.1:3000`, or on `DOCS_PORT`. The image builds from the repository's root, which the site reads. The development image holds the dependencies installed for Linux and the sources it was built from; `--watch` first copies the working tree's sources into the container, then each change after, which Vite reloads, and builds the image again when a `package.json`, `bun.lock` or `patches/` changes. A change to the design system's sources builds it again in the container; `Ctrl-C` stops the containers, `down` removes them.

### Versions

Each release attaches its site as `constitution-docs.tar.gz` with its checksum. The production image keeps the last ten releases after v0.95.0 that carry one, each unpacked under its version, and the working tree's build where no release carries its version; the sites of v0.95.0 and earlier write markup from strings, which the Trusted Types policy below blocks, so they are not served, and while no later release exists the image serves the working tree's build alone; `scripts/fetch-releases/main.ts` lays them out at the image's build. It writes `versions.json`, which the version menu of every release's site reads at the host's root, listing every release but the pre-releases, redirects `/`, `/docs/…` and `llms*.txt` to the release GitHub calls the latest, and answers an address with no file with the latest release's app shell as `404.html`, which shows the not-found page. `docker compose --profile production up` serves the working tree's build alone, under its version; `DOCS_KEPT_RELEASES=10` keeps the releases beside it. A build with `--secret id=github_token,env=GITHUB_TOKEN` lifts the API's limit of 60 requests an hour, and `--no-cache-filter releases` reads the releases again after one is promoted.

The script also writes the host's headers to `server.toml`: every document gets a content security policy that allows only its own scripts, each inline one by its hash and each one it loads by the integrity it binds it to, and requires Trusted Types; every answer gets the other security headers and its caching. `bun run test:e2e:bun-test` builds and serves the image through Compose and reads them from what it sends.

## How it is laid out

| Folder | Holds |
|---|---|
| `src/client.tsx`, `src/server.ts` | the entry files: the tab's hydration, and the server's, which builds the content once and hands it to every request as its context |
| `src/root` | the wiring of every adapter and use case per router, the server's content, the query client, the routes, the router and the document, which hand each screen its data, and the declarations of the `#site/*` modules the build serves |
| `src/presentation` | the documentation's screens and widgets, the styles of rendered rules, and the translations |
| `src/features/content` | the pages, their navigation and their search, read through TanStack Query behind ports: `infrastructure/fumadocs` serves them on the server and exports them as files, and `infrastructure/static-site` reads those files and searches their index in the tab |
| `src/features/releases` | the releases the version menu lists, read in the tab from the host's `versions.json` through TanStack Query |
| `src/libs` | the Fumadocs components the site composes and their skin, with `keepOneLayout` and the sidebar's hooks; the compiled bodies of the pages; the read of a served JSON file within a timeout |
| `scripts/fetch-releases` | the image's releases, the not-found page and the host's `server.toml`, laid out from GitHub's releases |
| `scripts/site` | the build: `siteModules`, the Vite plugin that serves the book's pages, their bodies and the sidebar's layout from memory, the remark plugins, the schema and the readers of the repository |
| `docker`, `compose.yaml`, `scripts/*.sh` | the image, its Compose services, the script that runs them and the one that lays out the releases' sites |

The site's look is `@droneey/design-browser`'s: its stylesheet, its Tailwind theme and its components, icons and popover through `@droneey/design-browser/react-dom`, with the site's own Fumadocs skin over them, and the repository's accent, `@droneey/constitution-brand`'s `brand.tokens.json`, which the root route hands to its `ThemeProvider`.
