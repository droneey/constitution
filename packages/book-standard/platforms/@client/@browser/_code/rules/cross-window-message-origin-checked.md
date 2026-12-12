---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: origin
with: []
tightens: null
---

Every message from another window
or frame is accepted only from an **origin** the **program** allows.

## Why

Any page can post a message to any window it holds,
so a handler that reads every message acts on whatever a hostile page sends it.

It builds on `outside-address-followed-only-from-an-allowlist`.

## Examples

```ts title="Avoid"
window.addEventListener("message", (event: MessageEvent<unknown>) => {
  completePayment(parsePaymentResult(event.data)); // from any page at all
});
```

```ts title="Prefer"
const PAYMENT_ORIGIN = "https://pay.provider.example";

window.addEventListener("message", (event: MessageEvent<unknown>) => {
  if (event.origin !== PAYMENT_ORIGIN) {
    return;
  }
  completePayment(parsePaymentResult(event.data));
});
```
