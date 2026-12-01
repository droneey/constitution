---
level: must
fact-type: package-manager-installs-package
about:
  role: package
  concept: package
with: []
tightens: null
---

Every **package** served only by a **registry** that is not open to all, such as a company's own, is installed only from the **registry** the project names for it.

## Why

A private name that is free on a public registry is installed from whoever claims it there.

## Examples

```text title="Avoid"
registries
  default  https://registry.public.example
  extra    https://packages.acme.example
```

```text title="Prefer"
registries
  default  https://registry.public.example
  @acme/*  https://packages.acme.example    only
```
