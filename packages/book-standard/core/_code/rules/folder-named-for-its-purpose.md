---
level: should
fact-type: artefact-named-after-artefact
about:
  role: named
  concept: folder
with: []
tightens: null
---

Every **folder**'s **name** says what its contents are for, never a **catch-all name**. Exempt: a role a **chapter**'s vocabulary names with its purpose.

## Why

A folder named by a catch-all word draws every file that has no other home, until nobody can say what it holds.

## Examples

```text title="Avoid"
libs/
└── helpers/
    ├── parse-csv
    ├── retry
    └── slugify
```

```text title="Prefer"
libs/
├── csv/
│   └── parse-csv
├── retries/
│   └── retry
└── slugs/
    └── slugify
```
