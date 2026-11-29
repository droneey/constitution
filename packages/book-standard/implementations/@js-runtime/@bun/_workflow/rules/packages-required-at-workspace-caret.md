---
level: must
fact-type: package-manager-installs-package
about: {role: package, concept: package}
with: [workspace]
tightens: own-package-resolved-from-the-working-tree
---

Every **package** and the root name each **package** of the **repository** they require at `workspace:^`, in `dependencies`, `devDependencies` and `optionalDependencies` alike.

## Why

A package required at a version resolves to a published copy, so the importer is tested against code other than the working tree's; one specifier for both kinds keeps one version of the package across the manifests, and `workspace:^` is packed as a caret range.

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
