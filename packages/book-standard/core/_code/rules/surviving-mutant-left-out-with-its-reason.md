---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: mutant}
with: []
tightens: null
---

When a **mutant** no **behaviour** can tell apart, or one in **code** no caller relies on, such as a log **call** or **text** only a **person** reads, survives, it is left out by the mutation **tool**'s **configuration** or marked in the **code** with its **reason**.

## Why

A mutant left alive with no mark reads as a gap in the specs, and its reason beside it tells the next reader it was weighed, not missed — mutation testing.

## Examples

```pseudo title="Avoid"
# the mutant of the log line's text survives, unmarked
log.info("order placed", { orderId })
```

```pseudo title="Prefer"
# mutation: ignore next line, text only an operator reads
log.info("order placed", { orderId })
```
