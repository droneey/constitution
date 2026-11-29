---
level: must
fact-type: value-has-type
about: {role: value, concept: parameter-object}
with: []
tightens: null
---

In a **typed file**, every exported **function**'s **parameter object** has a named **type**. This holds for a **function** its **module** exports and for a member of an exported **type**, such as a **TypeScript interface**'s **method**; a **function** inside its **module** may type that object inline in its **signature**.

## Why

An object typed inline in an exported signature has no name for callers and specs to build it by, so each spells its fields again, and the signature grows long to read and in its declarations.

## Examples

```ts title="Avoid"
// src/features/invoices/application/contracts/invoice-repository.port.ts
export interface InvoiceRepositoryPort {
  find(query: { readonly invoiceId: InvoiceId; readonly signal: AbortSignal }): Promise<Invoice | undefined>;
}
```

```ts title="Prefer"
// src/features/invoices/application/contracts/invoice-repository.port.ts
export type FindInvoiceQuery = {
  readonly invoiceId: InvoiceId;
  readonly signal: AbortSignal;
};

export interface InvoiceRepositoryPort {
  find(query: FindInvoiceQuery): Promise<Invoice | undefined>;
}
```
