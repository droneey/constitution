---
level: must
fact-type: code-receives-dependency
about: {role: code, concept: spec}
with: []
tightens: effect-faked-never-mocked
---

No **spec** mocks a **module**. It calls no `mock.module`, in any of its spellings, such as `vi.mock` and `jest.mock`, and no `spyOn` over a real **module**.

## Why

These are Bun's two ways to put another function in a module's place, so a spec that uses them proves the replacement instead of the code, and breaks when the module moves.

## Examples

```ts title="Avoid"
mock.module('../payments/payment-gateway', () => ({
  charge: async () => ({ reference: 'pay-1' }),
}));
```

```ts title="Prefer"
const checkOut = createCheckOut({ payments: createPaymentsFake({ reference: 'pay-1' }) });
```
