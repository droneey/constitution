---
level: should
fact-type: package-manager-installs-package
about: {role: package, concept: package}
with: []
tightens: null
---

Every **package** of the **repository** that another of its **packages** depends on is resolved from the working tree, never from the **registry**.

## Why

A package resolved from the registry gives the packages that use it its last published version, so a change to it reaches them only after it is published, untested by them.

## Examples

```text title="Avoid"
apps/shop-api/manifest
  @shop/money: 1.4.0          fetched from the registry
```

```text title="Prefer"
apps/shop-api/manifest
  @shop/money: workspace
```
