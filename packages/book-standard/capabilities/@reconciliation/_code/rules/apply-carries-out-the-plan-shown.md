---
level: must
fact-type: code-uses-value
about:
  role: code
  concept: reconciliation-apply
with: []
tightens: null
---

Every **reconciliation run** follows plan and apply. Its **reconciliation plan** compares one **config file**, read whole, with the **observed world** read when the plan is made, and its **reconciliation apply** carries out exactly that plan, the one its **user** was shown. A **reconciliation apply** is refused once the **config file** or the **managed world** has changed since its plan. A second **reconciliation apply** of the same **config file**, on a **managed world** nothing else changed meanwhile, changes nothing and reports no **change of the managed world**. One **reconciliation apply** at a time runs on each **reconciliation target**, under a **lock** that ends by itself once that apply stops, a killed one's included. The plan's outcome tells no change, a change and a **failure** apart in its **exit** status. Each **reconciliation stage** runs without the later ones, the rendering one needing only the **config file** and the **program**'s own **files**. The **program** reads no **environment variable** but those the **config file** references or that describe its **host**. A **reconciliation run** asked for a **reconciliation stage** runs each one before it first, in order. Exempt: from the variables, one that changes nothing a run does to the **managed world**.

## Why

A user approves the plan they read, so an apply that acts on another plan, on a world that has moved, or beside a second apply does what nobody approved and undoes or doubles it — the plan and apply workflow of declarative infrastructure tools.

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
