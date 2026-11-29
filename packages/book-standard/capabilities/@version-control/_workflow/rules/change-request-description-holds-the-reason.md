---
level: should
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: description}
with: []
tightens: null
---

Every **change request**'s **description** holds the **reason** for the **change**.

## Why

The description is where a reviewer reads why, and a change whose reason is missing there is reviewed without it.

## Examples

```text title="Avoid"
feat: Add partial refunds

Adds a partial refund use case and its endpoint.
```

```text title="Prefer"
feat: Add partial refunds

Support refunds one returned item at a time:
customers who send back one item of three are
refunded in full today, by hand, by support.
```
