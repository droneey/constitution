---
level: must
fact-type: value-holds-value
about: {role: whole, concept: mapping}
with: []
tightens: null
---

No **mapping** uses the merge key `<<`. Exempt: a **mapping** of a **file** whose own reader defines the key.

## Why

The merge key belongs to YAML 1.1 alone: a YAML 1.2 reader takes `<<` as an ordinary key, and the readers that merge do not merge alike — YAML 1.2.

## Examples

```yaml title="Avoid"
defaults: &defaults
  replicas: 2
  memory: 512Mi
orders:
  <<: *defaults
  replicas: 4
invoices:
  <<: *defaults
```

```yaml title="Prefer"
orders:
  replicas: 4
  memory: 512Mi
invoices:
  replicas: 2
  memory: 512Mi
```
