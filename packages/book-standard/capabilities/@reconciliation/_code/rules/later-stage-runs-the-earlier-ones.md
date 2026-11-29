---
level: should
fact-type: code-calls-code
about: {role: callee, concept: reconciliation-stage}
with: []
tightens: null
---

Every **reconciliation run** asked for a **reconciliation stage** runs each one before it first, in order.

## Why

A later reconciliation stage that skips the earlier ones acts on something no earlier one showed or checked.

It builds on `pipeline-steps-run-by-their-runner`.

## Examples

```pseudo title="Avoid"
# sites/presentation/bindings/queries/plan
function runPlan(configPath, planSite, context)
  let config = readConfig(configPath)

  return planSite({ config }, context)
```

```pseudo title="Prefer"
# sites/presentation/bindings/queries/plan
function runPlan(configPath, { checkConfig, renderConfig, planSite }, context)
  let config = readConfig(configPath)
  let validated = checkConfig({ config }, context)
  let rendered = renderConfig({ config: validated }, context)

  return planSite({ config: validated, rendered }, context)
```
