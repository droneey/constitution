---
level: must
fact-type: code-registers-code
about: {role: registrar, concept: package}
with: [distribution]
tightens: null
---

No **package** others install, whether a **distributed package** or one they install from elsewhere, such as a git URL or a tarball, installs a polyfill globally.

## Why

A polyfill a package installs globally replaces the one its consumer chose, so the consumer's values and the package's stop mixing, and the consumer's code runs on a built-in it never picked.

## Examples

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
