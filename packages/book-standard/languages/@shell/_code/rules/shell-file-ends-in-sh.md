---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: shell-script
with: []
tightens: format-has-one-extension
---

Every **script**'s **name** ends in `.sh`.
Exempt: a **file** a **tool** reads by a fixed **name** alone, such as a **hook**,
and a **program** installed on its **users**' **path** under its own **name** that is built
or linked from a **script** whose **name** ends in `.sh`.

## Why

A script with no extension is missed by every glob, linter and reader that looks for scripts,
and one in `.bash` is a second spelling every glob has to know,
while a program's name is what its users type.

## Examples

```text title="Avoid"
scripts/
├── release
└── back-up-orders.bash
```

```text title="Prefer"
.githooks/
└── pre-commit
scripts/
├── release.sh
└── back-up-orders.sh
```
