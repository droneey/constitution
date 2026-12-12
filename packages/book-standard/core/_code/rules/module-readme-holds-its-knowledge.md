---
level: should
fact-type: knowledge-recorded-in-artefact
about:
  role: knowledge
  concept: knowledge
with: []
tightens: null
---

All **knowledge** about a **module** as a whole that its **code** cannot show,
for the **module**'s readers in the **code**, lives in a **readme** beside it.

## Why

Knowledge kept far from its module, in one folder of everything, is not changed when the module is,
and drifts until it misleads the reader who trusts it.

## Examples

```text title="Tree"
shop/
├── src/features/billing/
│   ├── README.md          why invoices are numbered per year
│   ├── domain/
│   └── index
└── docs/
    ├── api.md             for integrators
    └── operations.md      for operators
```
