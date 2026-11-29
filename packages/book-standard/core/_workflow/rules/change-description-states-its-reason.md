---
level: should
fact-type: knowledge-recorded-in-artefact
about: {role: knowledge, concept: reason}
with: []
tightens: null
---

Every **change**'s **reason** is written in its **description**, never only in a conversation.

## Why

The next person who reads the change needs its reason, and a conversation is not where they will look.

## Examples

```text title="Avoid"
fix: Round the tax of each invoice line

(the reason was given in the review thread)
```

```text title="Prefer"
fix: Round the tax of each invoice line

The tax office sums the tax rounded per line,
so a total rounded once differed from its
assessment by a cent on invoices of many lines.
```
