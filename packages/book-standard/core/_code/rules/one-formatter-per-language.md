---
level: must
fact-type: formatter-formats-language
about: {role: language, concept: language}
with: []
tightens: null
---

Each **language** has at most one **formatter**, and no second **formatter** touches the **language**'s **files**. Exempt: a **language** no active **chapter** of the project gives a **formatter**.

## Why

Two formatters undo each other's work at every run, and each change then shows lines its author never touched.

## Examples

```text title="Avoid"
code      formatter A, then the linter's
          formatter: each undoes the other
Markdown  formatter C
```

```text title="Prefer"
code      formatter A
Markdown  formatter C
```
