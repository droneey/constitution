---
level: must
fact-type: run-reports-knowledge
about: {role: run, concept: run}
with: []
tightens: null
---

Every **run** that would destroy what its arguments do not name, or what it cannot restore, prints what it would destroy, before it asks or refuses. Exempt: a **run** given `--force`, its **confirmation** in advance.

## Why

A person asked to confirm what they cannot see confirms it blind, and one refused without seeing it cannot tell whether `--force` would destroy what they meant.

## Examples

```text title="Avoid"
$ shop orders purge --status cancelled
Delete the matching orders? [y/N]
```

```text title="Prefer"
$ shop orders purge --status cancelled
This deletes 3 cancelled orders and cannot be undone:
  A-1031  cancelled 2026-02-11  EUR 42.00
  A-1038  cancelled 2026-02-14  EUR 18.50
  A-1040  cancelled 2026-02-20  EUR 96.10
Delete them? [y/N]
```
