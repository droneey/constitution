---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: resource
with: []
tightens: null
---

Every **resource** the **program** shares with its **host** has one writer. It holds for a signal's **handler**, the **exit code** or the working directory. A **standard stream** it shares with its **host** has one writer per kind of record it carries. Exempt: from the first sentence, a **standard stream**.

## Why

Two writers of one resource overwrite each other in an order nobody chose.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/import-orders.use-case
function createImportOrders({ files })
  return function(input, context)
    if not files.exists(input.path) then
      exitProcess(ExitCode.Failure)
    ...
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/import-orders.use-case
function createImportOrders({ files })
  return function(input, context)
    if not files.exists(input.path) then
      throw new ImportFileMissingError(input.path)
    ...

# presentation/bindings/last-resort
catch ImportFileMissingError
  return ExitCode.Failure
```
