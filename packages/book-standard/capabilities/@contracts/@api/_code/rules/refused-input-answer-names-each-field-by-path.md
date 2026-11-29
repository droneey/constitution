---
level: should
fact-type: value-holds-value
about: {role: whole, concept: answer}
with: []
tightens: null
---

Every **answer** to a refused input names the **path** of each field it refused.

## Why

An answer that does not point at the field leaves its caller guessing what to fix.

## Examples

```text title="Avoid"
{
  "code": "request.invalid-input",
  "details": { "message": "The order is invalid." },
  "occurrenceId": "occ_9e2c41a7f0"
}
```

```text title="Prefer"
{
  "code": "request.invalid-input",
  "details": {
    "fields": [
      { "path": "lines[2].quantity", "problem": "must be at least 1" },
      { "path": "delivery.postcode", "problem": "is required" }
    ]
  },
  "occurrenceId": "occ_9e2c41a7f0"
}
```
