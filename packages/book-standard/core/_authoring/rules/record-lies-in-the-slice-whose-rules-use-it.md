---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: record
with: []
tightens: null
---

Every **record** the **rules** of one **slice** alone use lies in that **slice**,
and one that two or more **slices** use lies at the **chapter level**.
A **record** that another **record** refers to is used by the **rules** these serve,
and a **rule parameter** that a **chapter**'s `sets` gives lies at its own **chapter**'s
**chapter level**, where the setter sees it.

## Why

A record at the chapter level that one slice alone uses is seen by every other slice,
which may then use it by mistake and tie itself to a slice a project can turn off,
while a record in one slice that another slice needs is out of that slice's reach,
so its rules name nothing there.

## Examples

```text title="Avoid"
core/vocabulary.yaml
  - id: slogan          core's chapter level, used only by the rules of core/_authoring
```

```text title="Prefer"
core/_authoring/vocabulary.yaml
  - id: slogan
```
