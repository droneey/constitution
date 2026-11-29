---
level: should
fact-type: program-holds-capability
about: {role: capability, concept: permission}
with: []
tightens: null
---

Every **permission** the **person** refuses costs only the **capability** that needs it, and every other **capability** keeps working.

## Why

A refusal that breaks what never needed the permission punishes the person for their choice, so they leave or grant it against their will.

## Examples

```pseudo title="Avoid"
component ExpensesScreen()
  if permissions.status(Camera) is Refused then
    return CameraRequired()

  return Stack(ExpenseList(), ScanReceiptButton())
```

```pseudo title="Prefer"
component ExpensesScreen()
  let scan = permissions.status(Camera) is Refused
    ? CameraRefusedNotice()
    : ScanReceiptButton()

  return Stack(ExpenseList(), scan)
```
