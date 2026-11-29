---
level: should
fact-type: program-holds-capability
about: {role: capability, concept: permission}
with: []
tightens: null
---

Every **permission** the **platform** asks the **person** for is requested when they first reach the **capability** that needs it. It is requested after the **screen** says why, never at start.

## Why

A person grants what they understand at the moment it is needed, and a request out of context is refused for good.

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
