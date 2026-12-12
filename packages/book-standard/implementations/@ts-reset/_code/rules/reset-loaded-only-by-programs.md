---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: program
with: []
tightens: null
---

ts-reset is loaded only by a **program**, once.
A **program**, which no **package** imports, loads it from `${parameter.source-folder}/reset.d.ts`,
so `JSON.parse` and a response body's `json()` return `unknown`, not `any`,
and a published **package** never loads it.

## Why

The standard library types them `any`, which neither the compiler nor the lint reports,
so outside data spreads through the program unchecked;
a package that loads it changes the types of every program that installs it.

It builds on `outside-value-unknown-until-parsed`.

## Examples

```ts title="Avoid"
// packages/billing/src/index.ts
import '@total-typescript/ts-reset';

export { createInvoice } from './invoices';
```

```ts title="Prefer"
// apps/shop/src/reset.d.ts
import '@total-typescript/ts-reset';
```
