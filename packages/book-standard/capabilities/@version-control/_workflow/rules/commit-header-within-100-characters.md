---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: commit-header}
with: []
tightens: null
---

Every **version-control commit**'s **header** holds at most 100 characters.

## Why

A longer header is truncated in every list of the repository history and in the release notes made from it, so the end of its subject is lost to its readers.

## Examples

```text title="Avoid"
feat: Add partial refunds for paid orders, with a refund per returned item, its invoice and a mail to the customer
```

```text title="Prefer"
feat: Refund paid orders one returned item at a time
```
