---
level: should
fact-type: artefact-has-name
about: {role: artefact, concept: shape}
with: []
tightens: null
---

All fields of every **shape** the **API** exchanges are named in one **name case** across the whole **API**. Exempt: a field whose **name** a standard or a protocol fixes, such as a member of a problem **document**.

## Why

Fields named in two cases make a caller guess each field's spelling and fail on a wrong guess, and a generated client mixes two conventions in one type.

## Examples

```text title="Avoid"
{
  "orderId": "ord-7",
  "created_at": "2026-11-08T10:00:00Z",
  "TotalAmount": "48.00"
}
```

```text title="Prefer"
{
  "orderId": "ord-7",
  "createdAt": "2026-11-08T10:00:00Z",
  "totalAmount": "48.00"
}
```
