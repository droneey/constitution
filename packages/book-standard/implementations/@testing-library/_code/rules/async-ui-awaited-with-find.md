---
level: should
fact-type: code-lies-in-code
about: {role: whole, concept: test-code}
with: []
tightens: null
---

**Test code** awaits everything that appears asynchronously with `findBy…` or `waitFor`.

## Why

A query that does not wait fails before the screen shows what it waits for, and a fixed delay is too short on a slow machine; `findBy…` and `waitFor` retry until the screen shows it, or fail when their timeout passes.

It builds on `test-never-sleeps-a-fixed-time`.

## Examples

```tsx title="Avoid"
// Act
renderScreen(<OrderScreen orderId={orderId} />);
await new Promise((resolve) => setTimeout(resolve, 500));

// Assert
expect(screen.getByRole('heading', { name: 'Order 1042' })).toBeVisible();
```

```tsx title="Prefer"
// Act
renderScreen(<OrderScreen orderId={orderId} />);

// Assert
expect(await screen.findByRole('heading', { name: 'Order 1042' })).toBeVisible();
```
