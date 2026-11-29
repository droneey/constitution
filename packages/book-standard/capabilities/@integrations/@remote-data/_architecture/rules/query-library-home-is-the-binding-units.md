---
level: must
fact-type: code-imports-dependency
about: {role: importer, concept: code}
with: []
tightens: layer-imports-dependencies-by-its-role
---

The **query library** is imported only by the **binding units** and by ${parameter.composition-root}/, which builds its **client**. The **binding units** are those in the **presentation** of **features**, of **composition modules** and of the **program**. Exempt: the **query library** of an **adapter cache**.

## Why

A unit that queries outside the binding units can no longer be shown or run with plain data, an adapter that caches holds a second remote-data cache, and a library that caches takes the program's data into code every program shares.

## Examples

```text title="Avoid"
imports of the query library
  root/cache
  carts/presentation/bindings/queries/show-cart
  carts/application/use-cases/queries/get-cart
                      reads the cache itself
```

```text title="Prefer"
imports of the query library
  root/cache
  carts/presentation/bindings/queries/show-cart
  carts/presentation/bindings/commands/add-line
```
