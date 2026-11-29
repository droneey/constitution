---
level: must
fact-type: occurrence-has-measure
about: {role: occurrence, concept: attempt}
with: []
tightens: null
---

Every **attempt** at signing in, at a one-time code or at a **recovery token** is limited per **account**. The limit is a growing delay or a lock the **account**'s owner can lift.

## Why

An unlimited attempt lets an attacker try passwords, or all of a short code's values, against one account until one works.

## Examples

```text title="Avoid"
failed sign-ins for ana@shop.example
  1     refused
  2     refused
  ...
  9840  accepted
```

```text title="Prefer"
failed sign-ins for ana@shop.example
  1-5   refused
  6     refused, next try in 2 s
  7     refused, next try in 4 s
  8     refused, next try in 8 s
  ...
  20    locked until ana unlocks it
        from the link sent to her
```
