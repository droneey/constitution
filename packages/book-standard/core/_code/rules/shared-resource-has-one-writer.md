---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: resource
with: []
tightens: null
---

Every **resource** the **program** shares with its **host**, such as a signal's **handler**,
the **exit code** or the working directory, has one writer,
a **standard stream** one per kind of record it carries.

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
