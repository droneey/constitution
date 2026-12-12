---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Every **package** holds at most one **composition root**.
A **library** holds none.
A **program** assembled by a root of its own, as one on another **framework** or runtime is,
is a **package** of its own, and all the **entry files** that start one root,
however each starts it, belong to that root's **package**.

## Why

A root is one place only while a package has one;
a second root splits every layer between two programs that assemble it differently.

## Examples

```text title="Tree"
packages/
├── shop-api/              a program on the HTTP framework: one root
│   └── src/
│       ├── main.*         starts the root
│       ├── entrypoints/
│       │   └── cli/       starts the same root another way
│       └── root/
├── shop-worker/           wired apart, on a queue runtime: its own root
│   └── src/root/
└── shop-core/             what both run, a library: no root
    └── src/features/
```
