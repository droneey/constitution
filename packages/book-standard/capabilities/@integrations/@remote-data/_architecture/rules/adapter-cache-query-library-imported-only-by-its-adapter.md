---
level: must
fact-type: code-imports-dependency
about: {role: importer, concept: code}
with: []
tightens: layer-imports-dependencies-by-its-role
---

The **query library** of an **adapter cache** is imported only by that cache's **adapter** and by ${parameter.composition-root}/.

## Why

An adapter that caches holds the one remote-data cache of what its remote system answers, and a library that caches imported anywhere else takes that data into code that does not own it, as a second remote-data cache.

## Examples

```text title="Avoid"
imports of the query library
  root/cache
  catalogue/infrastructure/catalogue-api/catalogue.adapter
  catalogue/application/use-cases/queries/get-product
                      reads the cache itself
```

```text title="Prefer"
imports of the query library
  root/cache
  catalogue/infrastructure/catalogue-api/catalogue.adapter
```
