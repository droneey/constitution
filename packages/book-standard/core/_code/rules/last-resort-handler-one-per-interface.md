---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: interface
with: []
tightens: null
---

Each **interface** of the **program** has one **handler of last resort**. Every **defect** caught anywhere in that **interface**, however many places catch **failures** there, is handed to its **handler of last resort**. It turns every **failure** that reaches it into what that **interface**'s **user** sees.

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
