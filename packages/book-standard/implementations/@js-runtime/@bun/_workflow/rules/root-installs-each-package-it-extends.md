---
level: must
fact-type: package-manager-installs-package
about: {role: package, concept: package}
with: [workspace]
tightens: own-package-resolved-from-the-working-tree
---

The root installs as a **dependency** each **package** whose **configuration** it extends, never reaching it by a **path**.

## Why

A root that reaches a package's configuration by a path uses it as no consumer does, so what the root checks is not what a consumer gets.

## Examples

```jsonc title="Avoid"
// biome.jsonc
{
  "extends": ["./packages/biome-config/biome.jsonc"]
}
```

```jsonc title="Prefer"
// package.json
{
  "devDependencies": { "@shop/biome-config": "workspace:^" }
}

// biome.jsonc
{
  "extends": ["@shop/biome-config/biome"]
}
```
