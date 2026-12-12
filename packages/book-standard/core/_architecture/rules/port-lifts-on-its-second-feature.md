---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: port
with: []
tightens: null
---

Every **port** to an **outside system** lies in the **kernel**'s `${parameter.contract}/` while two
or more **features** need it in the same **words**, as a clock's or a mailer's,
and otherwise with each **feature** that needs it, never sideways in another **feature**.

## Why

A port owned by one feature and used by another couples the second to the first,
and one lifted before a second feature needs it in the same words guesses at a sharing
that may never come.

## Examples

```text title="Avoid"
src/
├── features/
│   ├── billing/   imports orders' port
│   └── orders/
│       └── application/contracts/
│           └── clock.port
└── kernel/
```

```text title="Prefer"
src/
├── features/
│   ├── billing/   imports the kernel's
│   └── orders/    imports the kernel's
└── kernel/
    └── contracts/
        └── clock.port
```
