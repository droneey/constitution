---
level: should
fact-type: program-holds-capability
about:
  role: capability
  concept: permission
with: []
tightens: null
---

Every **permission** the **platform** asks for is requested when the **person** first reaches the **capability** needing it, after the **screen** says why. A refusal costs only that **capability**, which then says what it lacks and how to grant it in the **platform**'s **settings**.

## Why

A request out of context is refused for good, and a refusal that breaks more, or fails silently, leaves the person no way back — the platforms' permission guidelines.

## Examples

```pseudo title="Avoid"
function onAppStart()
  call permissions.request(Camera)
  call permissions.request(Notifications)
```

```pseudo title="Prefer"
component ScanReceiptPrompt()
  return Stack(
    Text("Allow the camera to scan a receipt into this expense."),
    Button(label: "Allow camera", onPress: function() permissions.request(Camera))
  )
```
