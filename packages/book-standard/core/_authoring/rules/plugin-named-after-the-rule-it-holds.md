---
level: should
fact-type: artefact-named-after-artefact
about:
  role: named
  concept: plugin
with: []
tightens: null
---

Every **plugin** that holds a **rule** is named after that **rule**'s **slug**.

## Why

A plugin named otherwise cannot be traced to the rule it holds,
so whoever changes the rule never finds it.

## Examples

```text title="Avoid"
implementations/@lefthook/_workflow/presets/plugins/shell/
└── check-message.sh
```

```text title="Prefer"
implementations/@lefthook/_workflow/presets/plugins/shell/
└── commit-header-follows-conventional-commits.sh
```
