---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: expected-failure}
with: []
tightens: catch-handles-only-what-it-recognises
---

Every **expected failure** of a **handler** or a **React effect** is handled in it, never left for an **error boundary**.

## Why

React sends a boundary only the errors of rendering, so an expected failure left to a boundary is never shown and its user is never told what went wrong.

## Examples

```ts title="Avoid"
const onApplyCoupon = async (code: string): Promise<void> => {
  await applyCoupon({ cartId, code });
};
```

```ts title="Prefer"
const onApplyCoupon = async (code: string): Promise<void> => {
  try {
    await applyCoupon({ cartId, code });
  } catch (error) {
    if (!(error instanceof CouponExpiredError)) {
      throw error;
    }

    setCouponFailure(error.code);
  }
};
```
