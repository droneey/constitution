---
level: should
fact-type: value-written-in-format
about: {role: value, concept: value}
with: []
tightens: null
---

Each kind of **value** in the **config file**, such as a **size** or a **duration**, is written in one syntax.

## Why

Two syntaxes for one kind make a user guess which one a field takes, and let two parsers read one value two ways.

## Examples

```text title="Avoid"
cache:
  maxSize: 512MB
  ttl: 3600
uploads:
  maxSize: 10485760
  timeout: 30s
```

```text title="Prefer"
cache:
  maxSize: 512MB
  ttl: 1h
uploads:
  maxSize: 10MB
  timeout: 30s
```
