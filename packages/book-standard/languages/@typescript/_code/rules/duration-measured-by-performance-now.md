---
level: must
fact-type: value-interpreted-under-ambient-value
about: {role: value, concept: duration}
with: []
tightens: duration-measured-on-a-monotonic-clock
---

Every **duration** the **program** measures is the difference of two `performance.now()` readings, never of `Date.now()` or `Temporal.Now` **values**.

## Why

`Date.now()` and `Temporal.Now` read the wall clock, which jumps when the machine's time is corrected, so an elapsed time taken from them can come out negative or hours long; `performance.now()` only moves forward.

## Examples

```ts title="Avoid"
export const timeRequest = async ({ route, next }: TimeRequestInput): Promise<Response> => {
  const startedAt = Date.now();
  const response = await next();
  requestDuration.record(Date.now() - startedAt, { route });
  return response;
};
```

```ts title="Prefer"
export const timeRequest = async ({ route, next }: TimeRequestInput): Promise<Response> => {
  const startedAt = performance.now();
  const response = await next();
  requestDuration.record(performance.now() - startedAt, { route });
  return response;
};
```
