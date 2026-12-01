---
level: must
fact-type: participant-holds-capability
about:
  role: participant
  concept: person
with:
- accounts
tightens: null
---

Wherever a **person** can create an **account** in the **app**, they can start its deletion inside the **app**.

## Why

A person who has only the app cannot leave without hunting for a support address, and the app stores refuse an app that offers no way.

It builds on `personal-data-erased-on-request`.

## Examples

```swift title="Avoid"
Section("Account") {
    Text("To delete your account, write to support@shop.example.")   // no way to start it in the app
}
```

```swift title="Prefer"
Section("Account") {
    Button("Delete account", role: .destructive) { isConfirmingDeletion = true }
}
.confirmationDialog("Delete your account?", isPresented: $isConfirmingDeletion) {
    Button("Delete account", role: .destructive, action: onDeletionConfirmed)
}
```
