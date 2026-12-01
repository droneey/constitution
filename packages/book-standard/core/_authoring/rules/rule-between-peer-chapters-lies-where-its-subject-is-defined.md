---
level: must
fact-type: rule-lies-in-artefact
about:
  role: rule
  concept: rule
with: []
tightens: null
---

Every **rule** that needs two independent **chapters** of one **layer** is about a **concept** that the **reach** of one of them holds and the other's does not, and lies in that **chapter**.

## Why

A rule between two peers whose subject both reach, or neither, has no one home: filed by its author's sense of whose behaviour it changes, it lies where the next author does not look for it, and no check can tell it from a misplaced one, while a subject one chapter alone defines gives it one place.

## Examples

```text title="Avoid"
implementations/@lefthook/_workflow/rules/staged-secret-scan-in-pre-commit.md
  with:
  - betterleaks
  about:
    role: artefact
    concept: staged-file          core's: both chapters reach it
```

```text title="Prefer"
implementations/@lefthook/_workflow/rules/staged-secret-scan-in-pre-commit.md
  with:
  - betterleaks
  about:
    role: hook
    concept: pre-commit-hook      lefthook's alone
```
