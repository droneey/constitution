---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: entry-file}
with: []
tightens: null
---

Every missing built-in a **program** relies on is polyfilled once, by its **entry file**. It is a built-in a runtime the **program** supports lacks, such as `Temporal`, `Symbol.dispose` or `DisposableStack`, and the **entry file** imports its polyfill before any **code** uses it. Exempt: a missing built-in of a **package** others install, which imports the polyfill's **module** **value** where it uses the built-in.

## Why

A polyfill imported where it is first used leaves the modules that load before it without the built-in, and one imported in two places gives two copies whose values do not mix, as the dates of two `Temporal`s do not.

## Examples

```ts title="Avoid"
// src/features/orders/domain/order/entities/order.aggregate.ts
import 'temporal-polyfill/global';

// src/features/invoices/domain/invoice/entities/invoice.aggregate.ts
import { Temporal } from '@js-temporal/polyfill';
```

```ts title="Prefer"
// src/main.ts
import 'temporal-polyfill/global';
import { startServer } from './root';

await startServer();
```
