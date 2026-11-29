---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: log}
with: []
tightens: null
---

Every **log**'s debug level is off in production.

## Why

Debug records in production multiply the volume a collector pays for and carry detail nobody meant an operator, or a leak, to read.

## Examples

```text title="Avoid"
production settings
  LOG_LEVEL    debug
```

```text title="Prefer"
production settings
  LOG_LEVEL    info

development settings
  LOG_LEVEL    debug
```
