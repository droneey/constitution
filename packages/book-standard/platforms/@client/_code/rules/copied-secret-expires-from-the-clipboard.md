---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every **secret** a **device program** copies to the clipboard expires from it.
It expires by the **platform**'s own expiry or by a clear the **program** makes
once the **secret**'s time is up, while the clipboard still holds it.
Such **secrets** include a one-time code, a **password** and a key.
Exempt: a **secret** copied on a **platform** that offers neither, such as a browser tab,
whose script can neither read the clipboard unasked nor write it while unfocused.

## Why

Other programs can read the clipboard, and a synced clipboard reaches the user's other devices,
so a secret left there is read long after its use.

## Examples

```swift title="Avoid"
UIPasteboard.general.string = oneTimeCode // stays until something replaces it
```

```swift title="Prefer"
UIPasteboard.general.setItems(
  [[UTType.plainText.identifier: oneTimeCode]],
  options: [
    .expirationDate: Date.now.addingTimeInterval(60),
    .localOnly: true,
  ]
)
```
