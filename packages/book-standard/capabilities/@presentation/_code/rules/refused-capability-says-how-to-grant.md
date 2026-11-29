---
level: should
fact-type: program-holds-capability
about: {role: capability, concept: capability}
with: []
tightens: null
---

Every **capability** whose **permission** was refused says what it lacks and how to grant it in the **platform**'s **settings**.

## Why

A capability that fails silently tells the person nothing, and a request once refused is often not shown again, so the settings are their only way back.

## Examples

```pseudo title="Avoid"
component ScanReceipt()
  if permissions.status(Camera) is Refused then
    return <absent>

  return ScanReceiptButton()
```

```pseudo title="Prefer"
component ScanReceipt()
  if permissions.status(Camera) is Refused then
    return Notice(
      text: "Scanning a receipt needs the camera. Allow it in Settings, under Expenses.",
      action: Button(label: "Open settings", onPress: permissions.openSettings)
    )

  return ScanReceiptButton()
```
