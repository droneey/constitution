---
level: should
fact-type: participant-checks-artefact
about: {role: checked, concept: captured-response}
with: []
tightens: null
---

Every **captured response** is verified against the system that gave it: it is captured again and any difference is reported. Exempt: a system of the same **repository**, which is checked against its own **contract**.

## Why

A remote system changes its answers without telling anyone, and a spec on an old capture keeps passing while the program breaks — contract testing.

## Examples

```text title="Avoid"
captures/payment-provider/
└── create-charge.json   captured 2024-05-10,
                         never again
```

```text title="Prefer"
captures/payment-provider/
└── create-charge.json   captured 2026-11-02

nightly   capture again from the provider's
          sandbox, report each difference:
          "amount_due" now "amount_owed"
```
