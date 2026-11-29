---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: package}
with: []
tightens: null
---

Every **package** nobody outside the **repository** installs carries in its **manifest** the **mark** that refuses publication. The **mark** is the one the **registry** its **package manager** would publish it to offers, wherever that **registry** offers one. The root's **manifest** is among them, wherever the root has a **manifest**.

## Why

A consumer who installed the root would get the repository's tooling instead of a package, and a publish run over the whole repository would release by mistake a package nobody outside installs, with whatever it holds.

## Examples

```text title="Avoid"
root manifest           name: shop
apps/shop-api manifest  name: @shop/api
```

```text title="Prefer"
root manifest           name: shop       publishable: no
apps/shop-api manifest  name: @shop/api  publishable: no
```
