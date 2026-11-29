---
level: must
fact-type: call-carries-value
about: {role: call, concept: call-across-a-process-boundary}
with: []
tightens: outside-call-can-be-cancelled
---

Wherever a **call across a process boundary** has its caller's signal and a **timeout**'s, the two are joined by `AbortSignal.any`. Neither is put in the other's place.

## Why

A call handed only one of the two signals ignores the other, so it runs on after the time is up or after its caller gave up.

## Examples

```ts title="Avoid"
export const fetchShippingQuote = async ({ parcel, signal }: FetchShippingQuoteInput): Promise<unknown> => {
  const response = await fetch(QUOTES_URL, {
    method: 'POST',
    body: JSON.stringify(parcel),
    signal: AbortSignal.timeout(QUOTE_TIMEOUT_MS),  // the caller's signal is dropped
  });
  return response.json();
};
```

```ts title="Prefer"
export const fetchShippingQuote = async ({ parcel, signal }: FetchShippingQuoteInput): Promise<unknown> => {
  const response = await fetch(QUOTES_URL, {
    method: 'POST',
    body: JSON.stringify(parcel),
    signal: AbortSignal.any([signal, AbortSignal.timeout(QUOTE_TIMEOUT_MS)]),
  });
  return response.json();
};
```
