---
level: must
fact-type: code-uses-value
about: {role: code, concept: reconciliation-apply}
with: []
tightens: null
---

Every **reconciliation apply** carries out exactly the **reconciliation plan** it acts on: the one its **user** was shown, or, for a **reconciliation apply** nobody watches, the one its **reconciliation run** made.

## Why

A user approves the reconciliation plan they read, and a reconciliation apply that does something else does what nobody approved.

## Examples

```pseudo title="Avoid"
function runApply(config, { planSite, applyPlan }, context)
  let shown = planSite({ config }, context)
  print(shown)
  awaitApproval(shown)

  let plan = planSite({ config }, context)  # not the plan the user approved
  applyPlan({ plan }, context)
```

```pseudo title="Prefer"
function runApply(config, { planSite, applyPlan }, context)
  let plan = planSite({ config }, context)
  print(plan)
  awaitApproval(plan)

  applyPlan({ plan }, context)
```
