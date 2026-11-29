---
level: must
fact-type: value-written-in-format
about: {role: value, concept: reconciliation-plan}
with: []
tightens: null
---

Every **reconciliation plan**'s outcome tells no **planned** **change of the managed world**, a **planned** one and a **failure** apart. It does so in a form a caller branches on, such as the **reconciliation run**'s **exit** status, never only in its **text**.

## Why

A script or a schedule that checks for drift cannot tell “all in place” from “could not look” by reading prose.

## Examples

```pseudo title="Avoid"
function main(arguments)
  let outcome = runPlan(arguments.configPath)

  print(outcome.summary)
  exit(0)
```

```pseudo title="Prefer"
let FAILED_EXIT_STATUS = 1
let CHANGES_EXIT_STATUS = 2

function main(arguments)
  let outcome = runPlan(arguments.configPath)

  print(outcome.summary)

  when outcome
    is NoChange then exit(0)
    is Failed then exit(FAILED_EXIT_STATUS)
    is Changes then exit(CHANGES_EXIT_STATUS)
```
