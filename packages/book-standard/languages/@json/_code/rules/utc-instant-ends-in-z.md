---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: instant
with: []
tightens: instant-written-as-an-rfc-3339-date-time
---

In JSON that is **machine text**, every zero-offset **instant** is a `date-time` ending in `Z`, never `+00:00`. Exempt: a **time** a **person** sets, written with its offset and its zone, and a **time** form an **outside format** or protocol fixes.

## Why

JSON has no type for a time, so a reader that does not parse the string compares it as text, and one instant spelled `+00:00` by one writer and `Z` by another compares unequal, while a time a person set in a zone at offset zero, such as London's in winter, carries `+00:00` as its place's own offset, which `Z` would deny — RFC 3339 and RFC 9557.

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
