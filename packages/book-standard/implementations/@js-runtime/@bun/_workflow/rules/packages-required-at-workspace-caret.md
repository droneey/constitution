---
level: must
fact-type: package-manager-installs-package
about:
  role: package
  concept: package
with:
- workspace
tightens: null
---

Every **package** and the root require each workspace **package** at `workspace:^`. The root installs as a **dependency**, never by **path**, each **package** whose **configuration** it extends.

## Why

A version or a path resolves another copy than the one consumers get — Bun workspaces.

## Examples

```json title="Avoid"
{
  "name": "@shop/api",
  "dependencies": {
    "@shop/money": "1.4.0"
  }
}
```

```json title="Prefer"
{
  "name": "@shop/api",
  "dependencies": {
    "@shop/money": "workspace:^"
  }
}
```

```jsonc title="Avoid"
// biome.jsonc
{
  "extends": ["./packages/biome-config/biome.jsonc"]
}
```

```jsonc title="Prefer"
// package.json
{
  "devDependencies": {
    "@shop/biome-config": "workspace:^"
  }
}
// biome.jsonc
{
  "extends": ["@shop/biome-config/biome"]
}
```
