---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: failure}
with: []
tightens: null
---

Every **failure** that reaches an **interface**'s **handler of last resort** is turned by it into what that **interface**'s **user** sees.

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
