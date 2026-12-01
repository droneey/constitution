# Site

> The Constitution's site: its documentation and its book, rendered from the repository.

The site reads the repository's Markdown as GitHub shows it — the README, `docs/`, `PROJECT.md`'s glossary, `DECISIONS.md` and `CONTRIBUTING.md` — and the book, `packages/book-standard`, through the model, which it builds in memory into a page for each chapter and one for each of its slices, at `/docs/<layer>/<chapter path>:<slice>`, as `/docs/languages/typescript:code`, and prerenders every page into a static site. The README's Documentation section is its sidebar; a link between two files becomes a link between their pages, a paragraph that holds only an [include link](../../CONTRIBUTING.md#change-a-document) becomes the text it links to, and a link to a file the site does not render leads to GitHub.

## Run it

```bash
bun --cwd=apps/docs run run:dev   # the site with live reload, at localhost:3000/v<version>/
bun --cwd=apps/docs run build     # the static site, in apps/docs/.output/public
```

The site builds from its own folder, two levels below the repository's root, where it finds the files it renders. It is served under `/v<version>/`, the version of `@droneey/constitution-book-standard`, as a release ships it; the dev server serves it there too and redirects `/` to it.

### In Docker

```bash
apps/docs/scripts/run.sh dev up     # the site with live reload, on the working tree
apps/docs/scripts/run.sh prod up    # the built site, served as files by static-web-server
apps/docs/scripts/run.sh dev down   # stops and removes the containers
```

Both listen on `127.0.0.1:3000`, or on `DOCS_PORT`. The image builds from the repository's root, which the site reads; the development containers keep the dependencies installed for Linux in volumes, made again when `bun.lock` changes.

### Versions

Each release attaches its site as `constitution-docs.tar.gz` with its checksum. The production image keeps the last ten releases that carry one, each unpacked under its version, and the working tree's build where no release carries its version; `scripts/fetch-releases.sh` lays them out at the image's build. It writes `versions.json`, which the version menu of every release's site reads at the host's root, listing every release but the pre-releases, redirects `/`, `/docs/…` and `llms*.txt` to the release GitHub calls the latest, and answers an address with no file with the app shell of the release it names, so each release shows its own not-found page. `scripts/run.sh prod up` serves the working tree's build alone, under its version; `DOCS_KEPT_RELEASES=10` keeps the releases beside it. A build with `--secret id=github_token,env=GITHUB_TOKEN` lifts the API's limit of 60 requests an hour, and `--no-cache-filter releases` reads the releases again after one is promoted.

## How it is laid out

| Folder | Holds |
|---|---|
| `src/root` | the wiring of every adapter and use case, the routes, the router and the document, which hand each screen its data |
| `src/composition/docs` | the documentation's screens, widgets and components, the styles of rendered rules, and the document's frame, which the sidebar marks |
| `src/features/content` | the pages and their search, behind ports: `infrastructure/fumadocs-mdx` compiles the collections at build time — the remark plugins, the repository's sidebar, the schema, and `bookModules`, the Vite plugin that serves the book's pages from memory — `infrastructure/fumadocs` serves them on the server, and `infrastructure/fumadocs-browser` loads their bodies and searches their index in the tab |
| `src/features/versions` | the releases the version menu lists, read from the host's `versions.json` |
| `src/libs/ui` | the Fumadocs components the site composes, from the library it installs, and its skin: the stylesheets that map Fumadocs onto the design system's tokens, and `keepOneLayout` |
| `docker`, `compose.yaml`, `scripts` | the image, its Compose services, the script that runs them and the one that lays out the releases' sites |

The site's look is `@droneey/design-browser`'s: its stylesheet, its Tailwind theme and its components, icons and popover through `@droneey/design-browser/react-dom`, with the site's own Fumadocs skin over them, and the repository's accent, `@droneey/constitution-brand`'s `brand.tokens.json`, which the root route hands to its `ThemeProvider`.
