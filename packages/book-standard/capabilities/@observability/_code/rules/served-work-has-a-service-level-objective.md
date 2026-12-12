---
level: should
fact-type: occurrence-has-measure
about:
  role: occurrence
  concept: work-item
with: []
tightens: null
---

Every kind of **work item** the **program**'s **users** depend on has a **service level objective**.
It is kept in the **repository** beside the **code** it holds to account.
Every **alert** on the health of that **work** fires on the rate at which its error budget burns,
never on a single sample past a fixed bound nor on a cause such as a busy processor.
A scheduled job's runs are such work: a tick whose run fails or never comes counts as failed,
unless it was skipped because the last run still works, as the job declares.

## Why

Without a target and its window nobody can weigh shipping against fixing,
and an alert on causes or fixed bounds wakes people for blips and misses slow burns —
the Google SRE book.

## Examples

```text title="Avoid"
work item    check-out
objective    none
```

```text title="Prefer"
work item    check-out
objective    99.5% of check-outs answered
             without a failure, within 2 s
window       28 days
```
