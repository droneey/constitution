---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: calendar-date
with: []
tightens: null
---

Every **calendar date** in **machine text** is an RFC 3339 `full-date`,
never a date-time at midnight.
Exempt: a **calendar date** whose form an **outside format** fixes.

## Why

A date written as a date-time at midnight falls on the day before
for a reader in a zone west of the writer's — RFC 3339.

## Examples

```text title="Avoid"
{ "invoiceId": "inv-7", "dueOn": "2026-11-01T00:00:00Z" }
```

```text title="Prefer"
{ "invoiceId": "inv-7", "dueOn": "2026-11-01" }
```
