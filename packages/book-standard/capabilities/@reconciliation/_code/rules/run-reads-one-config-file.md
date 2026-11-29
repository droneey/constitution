---
level: must
fact-type: process-receives-value
about: {role: value, concept: run-config-file}
with: []
tightens: null
---

Every **reconciliation run** takes the **state** it is to reach from one **config file** alone, read whole.

## Why

Inputs scattered across flags and files cannot be reviewed, repeated or diffed, so nobody can say from the inputs what a reconciliation run will do.

## Examples

```text title="Avoid"
$ sitectl apply --domain shop.example \
    --records records.csv \
    --buckets-from ./buckets/ \
    --ttl 300
```

```text title="Prefer"
$ sitectl apply site.config
```
