---
level: should
fact-type: code-lies-in-code
about: {role: whole, concept: shape}
with: []
tightens: null
---

Every shared **shape** is composed of small named **shapes**, never cut out of a large **type** by omitting or picking its fields. Such **shapes** include an **identifier**, timestamps and a page of results.

## Why

A shape cut from a large one changes whenever the large one does, and hides which fields its consumer needs.

## Examples

```ts title="Avoid"
export type InvoiceListItem = Omit<Invoice, 'lines' | 'billingAddress' | 'notes'>;
```

```ts title="Prefer"
export type Identified<TId> = { readonly id: TId };

export type Timestamped = {
  readonly createdAt: Temporal.Instant;
  readonly updatedAt: Temporal.Instant;
};

export type InvoiceListItem = Identified<InvoiceId> & Timestamped & { readonly total: Money };
```
