---
level: should
fact-type: feature-serves-subdomain
about:
  role: feature
  concept: feature
with: []
tightens: null
---

Every **feature** is classed by the most valuable **subdomain** it serves: the **core domain**,
a **supporting subdomain** or a **generic subdomain**.
It holds for a **composition module** with a **domain model** of its own.
The **core domain** and every **feature**'s **subdomains** and class are named in `PROJECT.md`.

## Why

Modelling effort spent evenly, or by a class each reader decides again because no file names it,
is spent mostly where the business gains least — the distillation of the core domain.

## Examples

```md title="Avoid"
<!-- PROJECT.md -->
| Feature  | Subdomains                       | Class      |
|----------|----------------------------------|------------|
| bookings | seat reservations, dynamic fares | supporting |
```

```md title="Prefer"
<!-- PROJECT.md -->
| Feature  | Subdomains                       | Class |
|----------|----------------------------------|-------|
| bookings | seat reservations, dynamic fares | core  |
```
