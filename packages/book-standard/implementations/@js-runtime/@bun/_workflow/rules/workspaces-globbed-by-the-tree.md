---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: package}
with: [workspace]
tightens: root-holds-one-workspace-per-language
---

The root's `workspaces` globs every **package** **folder of the tree**. It lists `apps/*` and `packages/*`, and for each **group folder** the glob of its **packages**, `apps/<group>/*` or `packages/<group>/*`.

## Why

Bun links only what the root's `workspaces` lists and ignores a `workspaces` field in a package; it skips a folder a glob matches without a `package.json`, so these globs take every package with one, alone or in a group, and pass over the group folders and the other languages' packages, while a path without a `package.json` fails the install, and a glob of two folders everywhere, `packages/*/*`, would take a folder inside a package that holds one.

## Examples

```json title="Avoid"
{
  "name": "shop",
  "private": true,
  "workspaces": ["apps/shop-web", "apps/shop-api", "packages/*/*"]
}
```

```json title="Prefer"
{
  "name": "shop",
  "private": true,
  "workspaces": ["apps/*", "packages/*", "packages/invoices/*"]
}
```
