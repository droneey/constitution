---
level: must
fact-type: change-includes-artefact
about: {role: change, concept: change}
with: []
tightens: null
---

Every **change** to the **code**'s **catalogue messages** carries the change it makes to the **source catalogue**. **Translations** may follow in a later **change**.

## Why

A source catalogue behind its code shows a text nobody can translate, and one ahead of it keeps texts nothing shows.

## Examples

```text title="Avoid"
change 1   cancel-order shows refundIssued
           source catalogue unchanged
change 2   source catalogue gains refundIssued
```

```text title="Prefer"
change 1   cancel-order shows refundIssued
           source catalogue gains refundIssued
change 2   uk and pl catalogues translate it
```
