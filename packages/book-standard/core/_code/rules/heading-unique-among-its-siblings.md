---
level: must
fact-type: heading-lies-in-document
about: {role: heading, concept: heading}
with: []
tightens: null
---

No two **headings** that share a parent **heading** share their **text**.

## Why

Two sibling headings with one name read alike in the outline and the table of contents, and a reader cannot tell which part each opens.

## Examples

```text title="Avoid"
# Refunds
## Card payments
### Deadlines
## Bank transfers
### Deadlines
### Deadlines
```

```text title="Prefer"
# Refunds
## Card payments
### Deadlines
## Bank transfers
### Deadlines
### Fees
```
