---
level: should
fact-type: artefact-has-name
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Every **package** of the **repository** is named under the **repository**'s own namespace.
The namespace is the one in the **registry** its **package manager** would publish it to,
published or not.
In a **registry** that has no namespaces,
its **name** opens with a prefix the **registry** reserves for the **repository**.

## Why

A package named outside the repository's namespace
or prefix can collide with another owner's package of the same name,
and a consumer cannot tell from the name which packages come from the same repository.

## Examples

```text title="Avoid"
packages/money/      name: money
packages/invoices/   name: invoices
```

```text title="Prefer"
packages/money/      name: @shop/money
packages/invoices/   name: @shop/invoices
```
