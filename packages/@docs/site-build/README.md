# Docs site builder

`@droneey/docs-site-build`: the plugins that build the docs site from the repository.
The site's configs only hand it their settings.

```ts
// vite.config.ts
siteModules({
  docsRoute: '/docs',
  repositoryRoot: resolve(dirname(fileURLToPath(import.meta.url)), '../..'),
  repositoryUrl: 'https://github.com/droneey/constitution',
});
```

```ts
// source.config.ts
const { config, documents, glossary, guide, overview } = siteSource({
  docsRoute: '/docs',
  repositoryRoot: resolve(dirname(fileURLToPath(import.meta.url)), '../..'),
  repositoryUrl: 'https://github.com/droneey/constitution',
});
```

| Setting | Meaning |
|---|---|
| `docsRoute` | the route the site serves its documentation under |
| `repositoryRoot` | the repository's root, an absolute path, taken from the config file's own place |
| `repositoryUrl` | the repository's address on GitHub, where a link to a file the site does not render leads |

| Export | Gives |
|---|---|
| `./vite` | `siteModules`, the Vite plugin that serves the book's pages, their bodies and the sidebar's layout as the modules `./modules/*` declares, built in memory from `packages/book-standard` and the README, and serves the site under the standard book's release |
| `./modules/*` | the declarations of the modules the Vite plugin serves, which the site imports by these names: `pages`, `layout` and `bodies`, with the types `BookPage` and `SiteLayout` of what they hold |
| `./fumadocs` | `siteSource`, the fumadocs-mdx collections of the guides, the README's overview, the glossary and the documents, with the remark plugins that include files and terms, lead links to the site, drop what GitHub alone shows and set the book's terms, and the global config that compiles the book's pages with their rule cards |

A link to a vocabulary of the standard book by a term's id, `vocabulary.yaml#slice`,
leads to the term on its page, or gives its definition where it is an include link;
an id the vocabulary does not hold fails the build.

Vite, fumadocs-mdx, fumadocs-core and Zod are peers: the plugins run on the site's own copies.
