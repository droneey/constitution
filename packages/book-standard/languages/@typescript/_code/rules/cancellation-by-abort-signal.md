---
level: should
fact-type: call-carries-value
about: {role: call, concept: call-across-a-process-boundary}
with: []
tightens: outside-call-can-be-cancelled
---

Every **function** that makes a **call across a process boundary** takes an `AbortSignal` and hands it on. It takes the signal by **name**, as a field of its **parameter object** or of a named object it takes beside it, such as one of the **call**'s options or its context, and hands it to each such **call**, whether it makes the **call** itself or through a **function** it calls.

## Why

A call the signal does not reach keeps working after its caller gave up, and a cancellation in any other form is one no API of the platform takes.

## Examples

```ts title="Avoid"
// src/features/catalog/infrastructure/http/price-list.adapter.ts
export const fetchPriceList = async ({ supplierId }: FetchPriceListInput): Promise<unknown> => {
  const response = await fetch(new URL(`suppliers/${supplierId}/prices`, SUPPLIER_API_URL), {
    signal: AbortSignal.timeout(SUPPLIER_TIMEOUT_MS),
  });
  return response.json();
};
```

```ts title="Prefer"
// src/features/catalog/infrastructure/http/price-list.adapter.ts
export const fetchPriceList = async ({ supplierId, signal }: FetchPriceListInput): Promise<unknown> => {
  const response = await fetch(new URL(`suppliers/${supplierId}/prices`, SUPPLIER_API_URL), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(SUPPLIER_TIMEOUT_MS)]),
  });
  return response.json();
};
```
