---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: code
with: []
tightens: null
---

All **code** that only builds or generates a **package** and
that no **entry file** of the **package**'s **program** reaches,
such as a build **program** or a generator's **configuration**, sits in the **build-code folder**,
`${parameter.build-code-folder}/`, never in the **source folder**.
Exempt: a **file** its **tool** finds by a fixed **name** alone.

## Why

Build code in the source either ships to consumers
or needs an exception from the rules on shipped code
(the dependencies it may import above all)
and each exception loosens them for the code that does ship.
Code the program runs stays under those rules even where only its output ships,
as a prerendered site's server does, since moving it out would free it from them.

## Examples

```text title="Avoid"
packages/orders/
├── src/
│   ├── features/
│   ├── bundle-size-report
│   └── index
└── manifest
```

```text title="Prefer"
packages/orders/
├── scripts/
│   └── bundle-size-report
├── src/
│   ├── features/
│   └── index
└── manifest
```
