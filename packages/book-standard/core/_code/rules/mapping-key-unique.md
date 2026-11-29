---
level: must
fact-type: value-written-in-artefact
about: {role: value, concept: mapping-key}
with: []
tightens: null
---

Every **key of a mapping** written as data, such as an object, a table or a dictionary, appears once in it.

## Why

Most parsers keep the last value of a repeated key silently, so the first one reads as set while it does nothing.

## Examples

```text title="Avoid"
{
  "timeoutMs": 5000,
  "retries": 3,
  "timeoutMs": 500
}
```

```text title="Prefer"
{
  "timeoutMs": 500,
  "retries": 3
}
```
