---
level: must
fact-type: code-makes-decision
about: {role: decision, concept: decision}
with: []
tightens: device-program-check-repeated-out-of-its-reach
---

Wherever the **app**'s server holds what a purchase unlocks, its **decision** to grant the purchase is made only after it verifies the **app store**'s signed transaction.

## Why

A modified app reports every purchase as paid, a subscription's renewal among them, and only the app store's signed record, checked where the app cannot reach, proves one was.

## Examples

```swift title="Avoid"
func buy(_ product: Product) async throws {
    guard case .success(let verification) = try await product.purchase() else { return }
    let transaction = try verification.payloadValue

    try await account.grantPremium()   // the server takes the app's word for it
    await transaction.finish()
}
```

```swift title="Prefer"
func buy(_ product: Product) async throws {
    guard case .success(let verification) = try await product.purchase() else { return }
    let transaction = try verification.payloadValue

    try await subscriptions.redeem(signedTransaction: verification.jwsRepresentation)
    await transaction.finish()
}
```
