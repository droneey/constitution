---
level: must
fact-type: package-manager-installs-package
about:
  role: package
  concept: package
with: []
tightens: null
---

Every **package**, a transitive one included, is installed only from a **registry**,
never from the place its **code** is developed,
an archive's **address** or a **path** outside the **repository**.
Exempt: a **package** of an ecosystem with no **registry**, taken as a **download**.

## Why

A dependency from where its code is developed,
an address or a path has no release date for the cooldown and no provenance,
and runs code as it installs even where install scripts are off.

## Examples

```text title="Avoid"
manifest
  dependencies:
    pdf-kit  from https://code.example/acme/pdf-kit
```

```text title="Prefer"
manifest
  dependencies:
    pdf-kit  2.3.1
```
