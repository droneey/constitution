---
level: should
fact-type: case-exercises-value
about:
  role: case
  concept: property-case
with: []
tightens: null
---

Every **property case** draws its inputs from one fixed seed.
Every **run** of its **specs** sets that seed once,
with `fc.configureGlobal` in a **file** the test runner loads before any **spec**,
and no **property case** passes a `seed` or a `path` of its own.

## Why

Fast-check seeds each run from the clock,
so a run in CI goes red once and green on a rerun of the same code and the failure is waved through
as flaky, and a mutant that only some draws kill survives one mutation run and dies in the next;
a seed and a path pasted from a failure's report to replay it, and left in the case,
start every later run at that one counterexample.

## Examples

```ts title="Avoid"
it('should return an order or a row error for any row', () => {
  // Act
  const asserting = () =>
    fc.assert(fc.property(fc.string(), checkParsesOrRefuses), {
      seed: -1_819_918_769,
      path: '0:2:3',
    });

  // Assert
  expect(asserting).not.toThrow();
});
```

```ts title="Prefer"
// src/__tests__/property-seed.fixtures.ts, which the test runner loads first
fc.configureGlobal({ seed: 20_261_126 });

// src/orders/__tests__/order-row.dto.test.ts
it('should return an order or a row error for any row', () => {
  // Act
  const asserting = () => fc.assert(fc.property(fc.string(), checkParsesOrRefuses));

  // Assert
  expect(asserting).not.toThrow();
});
```
