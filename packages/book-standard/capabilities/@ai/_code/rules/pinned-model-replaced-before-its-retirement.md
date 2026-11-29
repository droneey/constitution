---
level: must
fact-type: code-uses-value
about: {role: value, concept: model-snapshot}
with: []
tightens: null
---

Every pinned **model snapshot** is replaced before the retirement date its provider announced.

## Why

Every call to a retired model snapshot fails, so a replacement that ships after the date ships into an outage.

## Examples

```text title="Avoid"
writer-2025-06-01   retires 2026-12-01

2026-12-01   every ticket summary fails
2026-12-03   pin moved to writer-2026-09-15
```

```text title="Prefer"
writer-2025-06-01   retires 2026-12-01

2026-10-20   evals pass on writer-2026-09-15
2026-11-02   pin moved to writer-2026-09-15
2026-12-01   old snapshot retired, nothing calls it
```
