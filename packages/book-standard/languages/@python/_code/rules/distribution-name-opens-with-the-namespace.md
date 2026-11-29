---
level: should
fact-type: name-opens-with-word
about: {role: name, concept: name}
with: [workspace]
tightens: null
---

Every Python **package** of the **repository**, such as one of its **language workspace**, is distributed under a **name** that opens with `<namespace>-`, its `<namespace>` the **repository**'s own.

## Why

A registry with no namespaces of its own gives a name to whoever claims it first, so a package named without the repository's prefix collides with another owner's, and its consumer cannot tell which packages come from one repository.

It builds on `package-name-under-the-repositorys-namespace`.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# packages/invoices/pyproject.toml
[project]
name = "invoices"
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# packages/invoices/pyproject.toml
[project]
name = "acme-invoices"
```
