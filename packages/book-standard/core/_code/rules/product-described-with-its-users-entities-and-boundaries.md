---
level: should
fact-type: artefact-refers-to-artefact
about:
  role: referent
  concept: product
with: []
tightens: null
---

Every **product** is described in `PROJECT.md` with its **users**, its core **entities** and their relations, and what it does not do.

## Why

A product known only from its code is learnt anew by every person and agent who works on it, and a change that fits its task but not the product, built for the wrong users, on a misread entity or for something it does not do, is found out only once it ships.

## Examples

```md title="Avoid"
# Project Context

## One-liner

An app for orders.
```

```md title="Prefer"
# Project Context

## Context and users

Shop owners take orders by phone and need them in one list.

## Core entities and relationships

- **Order**: placed by one customer, holds one or more lines.

## Boundaries — what it does not do

No payments: the owners take them at the counter.
```
