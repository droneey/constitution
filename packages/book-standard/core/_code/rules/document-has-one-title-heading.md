---
level: must
fact-type: heading-lies-in-document
about: {role: document, concept: document}
with: []
tightens: null
---

Every **document** or **page** a **person** reads has one **top-level heading**, its title, or, while its **renderer** takes its title from its metadata, at most one. No **heading** comes before it. Exempt: a **document** or **page** whose form a **tool** generates.

## Why

Renderers, outlines and readers take the top-level heading as the document's name, so with none or two the document has no one name, and a heading above it opens the outline and the table of contents with one part of the document, which a reader who lands on it takes for the whole.

## Examples

```text title="Avoid"
# Refunds
## Card payments
# Bank transfers
## Deadlines
```

```text title="Prefer"
# Refunds
## Card payments
## Bank transfers
### Deadlines
```

```text title="Avoid"
## Before you start
# Refunds
## Card payments
```

```text title="Prefer"
# Refunds
## Before you start
## Card payments
```
