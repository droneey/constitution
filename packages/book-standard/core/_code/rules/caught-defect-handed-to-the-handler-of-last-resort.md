---
level: must
fact-type: failure-reaches-code
about: {role: failure, concept: defect}
with: []
tightens: null
---

Every **defect** caught anywhere in an **interface**, however many places catch **failures** there, is handed to that **interface**'s **handler of last resort**.

## Why

Without one handler per interface, a failure reaches its user in whatever shape the code that met it chose, or in the runtime's own, with internals shown and no next step.

## Examples

```pseudo title="Handler"
# presentation/bindings/last-resort
function runCommandLine(args, runCommand)
  try
    call runCommand(args)

    return ExitCode.Success
  catch error
    if checkIsExpectedFailure(error) then
      printFailure(error.code, error.details)

      return ExitCode.Failure

    let incidentId = reportDefect(error)

    printFailure("internal", { incidentId })

    return ExitCode.Defect
```
