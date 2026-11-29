---
level: should
fact-type: artefact-lies-beside-artefact
about: {role: artefact, concept: further-published-entry}
with: []
tightens: null
---

Every **further published entry** that serves no **framework** the **package** plugs into sits beside the **package**'s **surface**, never inside the tree.

## Why

A published entry kept elsewhere is a door a consumer does not find, and one placed inside the tree becomes a second home for what the tree already holds.

## Examples

```text title="Avoid"
payments/src/
├── <surface>
└── kernel/contracts/__tests__/
    ├── payment.fake
    └── testing          a further entry inside the tree
```

```text title="Prefer"
payments/src/
├── <surface>
├── testing              re-exports the fakes by name
└── kernel/contracts/__tests__/
    └── payment.fake
```
