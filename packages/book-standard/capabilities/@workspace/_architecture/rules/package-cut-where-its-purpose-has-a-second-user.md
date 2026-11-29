---
level: should
fact-type: artefact-justified-by-need
about: {role: artefact, concept: code}
with: []
tightens: null
---

All **code** goes to a **package** of ${parameter.dependency-unit}/ only where its purpose has more than one **user**: two or more **packages** of the **repository**, in one **language** or in several, or a **user** outside the **repository**, as a **package** the **repository** releases to others has. **Code** whose purpose has one **user** lives in that **user**'s **source**, whatever other **languages** the **repository** holds. A purpose's **users** are counted across its **languages**, so the one **package** a **cross-language purpose** has for each of its **languages**, `<group>/<language>/` in its **group folder**, stands though one **user** alone takes it. A **user** is a **package** that imports, runs or checks the **code**, or a project outside the **repository** that adds it as a **dependency**.

## Why

Kept with its one user a piece changes with it, while one cut out before its purpose has a second user guesses at a sharing that may never come, and every change to it then crosses a boundary for nothing — you aren't gonna need it.

It builds on `structure-appears-only-on-a-present-need`.

## Examples

```text title="Avoid"
apps/
└── shop-api/          the only user of the money helpers
packages/
└── money/             cut out for a second user to come
```

```text title="Prefer"
apps/
└── shop-api/
    └── src/shared/money/
```
