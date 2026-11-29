---
level: must
fact-type: call-carries-value
about: {role: call, concept: call-across-a-process-boundary}
with: []
tightens: outside-call-has-a-timeout
---

Every **call across a process boundary** whose **client** is given no **timeout** of its own is timed out by `AbortSignal.timeout(ms)`.

## Why

A timer of the program's own is a timeout no API of the platform takes, so the call it should stop goes on after the time runs out.

## Examples

```ts title="Avoid"
export const fetchRates = async ({ currency, signal }: FetchRatesInput): Promise<unknown> => {
  const response = await Promise.race([
    fetch(new URL(`rates/${currency}`, RATES_API_URL), { signal }),
    rejectAfter(RATES_TIMEOUT_MS),
  ]);
  return response.json();
};
```

```ts title="Prefer"
export const fetchRates = async ({ currency, signal }: FetchRatesInput): Promise<unknown> => {
  const response = await fetch(new URL(`rates/${currency}`, RATES_API_URL), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(RATES_TIMEOUT_MS)]),
  });
  return response.json();
};
```
