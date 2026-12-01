---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: entry-file
with: []
tightens: null
---

Every missing built-in a **program** relies on is polyfilled once, by its **entry file**. It is a built-in a runtime the **program** supports lacks, such as `Temporal`, `Symbol.dispose` or `DisposableStack`, and the **entry file** imports its polyfill before any **code** uses it. No **package** others install, whether a distributed package or one they install from elsewhere, such as a git URL or a tarball, installs a polyfill globally. Exempt: from the first two sentences, a missing built-in of a **package** others install, which imports the polyfill's **module** **value** where it uses the built-in.

## Why

A polyfill imported where it is first used leaves the modules that load before it without the built-in, one imported in two places gives two copies whose values do not mix, as the dates of two `Temporal`s do not, and one a package installs globally replaces the one its consumer chose, so the consumer's values and the package's stop mixing and the consumer's code runs on a built-in it never picked.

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

```ts title="Avoid"
// packages/booking-calendar/src/get-first-day-of-month.ts
import 'temporal-polyfill/global';

/** The first day of the month a date falls in. */
export const getFirstDayOfMonth = (date: Temporal.PlainDate): Temporal.PlainDate => date.with({ day: 1 });
```

```ts title="Prefer"
// packages/booking-calendar/src/get-first-day-of-month.ts
import { Temporal } from 'temporal-polyfill';

/** The first day of the month a date falls in. */
export const getFirstDayOfMonth = (date: Temporal.PlainDate): Temporal.PlainDate => date.with({ day: 1 });
```
