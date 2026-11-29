---
level: must
fact-type: value-written-in-format
about: {role: value, concept: mapping}
with: []
tightens: null
---

Every list and every **mapping** is written in block style, one entry to a line, never in flow style. Flow style writes it within brackets or braces, as `[a, b]` or `{key: value}`. Exempt: an empty **collection**, written `[]` or `{}`, and a **file** whose form a **tool** generates.

## Why

A collection in flow style changes as one line, so a diff shows the whole collection for the one entry that changed, and a review misses which.

## Examples

```yaml title="Avoid"
orders:
  regions: [eu-west-1, eu-central-1, us-east-1]
  labels: {team: orders, tier: critical}
```

```yaml title="Prefer"
orders:
  regions:
    - eu-west-1
    - eu-central-1
    - us-east-1
  labels:
    team: orders
    tier: critical
```
