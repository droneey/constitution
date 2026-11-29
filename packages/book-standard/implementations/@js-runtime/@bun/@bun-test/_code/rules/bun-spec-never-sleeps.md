---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: spec}
with: []
tightens: test-never-sleeps-a-fixed-time
---

No **spec** sleeps a fixed time. It calls neither `Bun.sleep`, `Bun.sleepSync` nor the `setTimeout` of `node:timers/promises`, and calls no `setTimeout` inside a promise.

## Why

These are the fixed delays a spec reaches for, too short on a slow machine, where the spec fails at random, and wasted on a fast one; the fake clock of `bun:test` or a wait on a condition replaces them.

## Examples

```ts title="Avoid"
test('should expire the cart when 30 minutes pass', async () => {
  // Arrange
  const cart = openCart();
  // Act
  await Bun.sleep(1_800_000);
  // Assert
  expect(cart.checkHasExpired()).toBe(true);
});
```

```ts title="Prefer"
test('should expire the cart when 30 minutes pass', () => {
  // Arrange
  setSystemTime(new Date('2026-03-01T10:00:00Z'));
  const cart = openCart();
  // Act
  setSystemTime(new Date('2026-03-01T10:30:00Z'));
  // Assert
  expect(cart.checkHasExpired()).toBe(true);
});
```
