---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: instant
with: []
tightens: instant-written-as-an-rfc-3339-date-time
---

In JSON that is **machine text**, every zero-offset **instant** is a `date-time` ending in `Z`, never `+00:00`. Exempt: an **instant** whose form an **outside format** fixes.

## Why

JSON has no type for a time, so a reader that does not parse the string compares it as text, and one instant spelled `+00:00` by one writer and `Z` by another compares unequal — RFC 3339.

## Examples

```json title="Avoid"
{
  "orderId": "ord_1042",
  "placedAt": "2026-11-08T14:30:00+00:00",
  "paidAt": "2026-11-08T14:31:12Z"
}
```

```json title="Prefer"
{
  "orderId": "ord_1042",
  "placedAt": "2026-11-08T14:30:00Z",
  "paidAt": "2026-11-08T14:31:12Z"
}
```
