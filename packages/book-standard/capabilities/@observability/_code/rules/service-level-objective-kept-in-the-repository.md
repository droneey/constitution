---
level: should
fact-type: objective-kept-in-artefact
about: {role: objective, concept: service-level-objective}
with: []
tightens: null
---

Every **service level objective** is kept in the **repository**, beside the **code** it holds to account.

## Why

An objective kept only in a monitoring console changes apart from the code it measures, and no review sees it drift.

## Examples

```text title="Avoid"
shop/
└── src/
objective check-out   set by hand in the
                      monitoring console
```

```text title="Prefer"
shop/
├── objectives/
│   └── check-out   99.5% within 2 s,
│                   over 28 days
└── src/
```
