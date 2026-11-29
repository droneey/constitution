---
level: should
fact-type: occurrence-makes-artefact
about: {role: occurrence, concept: reconciliation-run}
with: []
tightens: null
---

Everything a **reconciliation run** produces lands in one work folder of its own, apart from the **config file**. Such **output** includes rendered files and **state** records.

## Why

Output scattered beside the config file mixes with what the user wrote, is committed or edited by mistake, and cannot be cleared or ignored as a whole.

## Examples

```text title="Avoid"
site/
├── site.config
├── rendered/
│   ├── records
│   └── buckets
├── last-plan.json
└── state.json
```

```text title="Prefer"
site/
├── site.config
└── .sitectl/
    ├── rendered/
    │   ├── records
    │   └── buckets
    ├── last-plan.json
    └── state.json
```
