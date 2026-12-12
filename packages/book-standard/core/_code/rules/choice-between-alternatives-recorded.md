---
level: should
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: decision-record
with: []
tightens: null
---

Every **strategic choice** between real alternatives is recorded with what it rejected in the
**decision record**, `DECISIONS.md`, by the **change** that makes it.
Its **entry of the decision record** states the choice as it now stands, in a few lines:
what was chosen, what was rejected and why, and its date.
No **entry of the decision record** holds a choice the **code**,
a **rule's Why** or a **change**'s **description** already explains, such as a **rule**'s wording,
**level** or place, a **rule** split, merged or renamed, a fix or a version bump.

## Why

A strategic choice recorded without its rejected alternatives is argued again by everyone who meets
them, and a log that also keeps every rule's change and every fix buries those few under what the
history already holds — an architecture decision record.

## Examples

```md title="DECISIONS.md"
## A relational store keeps the orders · 2026-10-02

Chosen: a relational store, for transactions across an order and its payments.

Rejected:
- A document store: an order and its payments would need a two-phase write.
- An embedded file store: the orders service runs on three hosts that share one store.
```
