# Docs site modules

`@droneey/docs-site-modules`: the contract between the docs site and its builder,
`@droneey/docs-site-build`.
It holds the ids of the modules the builder serves and the types of what they hold, and no code.

| Module | Holds |
|---|---|
| `#site/pages` | the book's pages, `BookPage` each, with the module of its compiled body |
| `#site/bodies` | the compiled body of each page, by its path |
| `#site/body/<path>` | one page's compiled body |
| `#site/layout` | the sidebar's layout, `SiteLayout`, built from the README |

The site declares each module in its own `src/root/site/*.d.ts` with these types;
a compiled body keeps fumadocs-mdx's own type.
