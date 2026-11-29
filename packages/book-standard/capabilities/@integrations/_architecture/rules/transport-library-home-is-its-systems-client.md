---
level: must
fact-type: artefact-imports-artefact
about: {role: imported, concept: remote-transport}
with: []
tightens: null
---

The **remote transport** **library** is imported only by ${parameter.composition-root}/, the **mapper** of its **failures** and the one **module** that speaks its system's **remote transport**: an **adapter** of that system, or a **client** under ${parameter.libs}/ that knows nothing of the **program** and that its **adapters** share. ${parameter.composition-root}/ builds its instances.

## Why

The network is an effect, so each other import of the library is one more place a spec cannot replace with a fake, and one more place its failures escape the one mapper every adapter shares.

It builds on `layer-imports-dependencies-by-its-role`.

## Examples

```text title="Avoid"
imports of http-transport
  root/payment-provider
  payments/infrastructure/payment-provider/payment.adapter
  infrastructure/payment-provider/failures
  payments/application/use-cases/commands/refund-payment
                         catches its TimeoutError
```

```text title="Prefer"
imports of http-transport
  root/payment-provider
  payments/infrastructure/payment-provider/payment.adapter
  infrastructure/payment-provider/failures
```
