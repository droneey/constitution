---
level: must
fact-type: knowledge-recorded-in-artefact
about: {role: knowledge, concept: decision-entry}
with: []
tightens: null
---

No **entry of the decision record** holds a choice that the **code**, a **rule's Why** or a **change**'s **description** already explains. Such a choice is, for example, a **rule**'s wording, **level** or place, a **rule** split, merged or renamed, a fix or a version bump.

## Why

Entries for what the history already explains bury the few strategic choices among them, so a reader who looks for why a store or a framework was chosen gives up before finding it, and each copy drifts from the code or the description it repeats.

## Examples

```md title="Avoid"
## zod bumped to 4.1 · 2026-11-18

Chosen: zod 4.1, for its faster parse.
```

```md title="Prefer"
## A relational store keeps the orders · 2026-10-02

Chosen: a relational store, for transactions across an order and its payments.

Rejected:
- A document store: an order and its payments would need a two-phase write.
```
