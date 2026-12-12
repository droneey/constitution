---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: set-member
with: []
tightens: null
---

The **members** of every **open set** live in a **folder** of their own,
and nothing else lives there.

## Why

Members mixed with their machinery are told apart only by their names,
so a member is taken for machinery or the reverse, and adding one means first finding where it goes.

## Examples

```text title="Avoid"
lint/rules/
├── no-empty-folder
├── readme-present
├── single-extension
├── rule-registry
└── run-rules
```

```text title="Prefer"
lint/
├── rules/
│   ├── no-empty-folder
│   ├── readme-present
│   └── single-extension
├── rule-registry
└── run-rules
```
