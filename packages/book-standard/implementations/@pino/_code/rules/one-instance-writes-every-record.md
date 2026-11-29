---
level: must
fact-type: diagnostic-written-through-artefact
about: {role: diagnostic, concept: log-record}
with: []
tightens: log-record-passes-one-pipeline
---

One **pino instance** writes every **log record**. It is created at the **program**'s start, **code** logs through it or its children, and no second instance writes a **log record**.

## Why

The mask and the trace id are options of the instance, so a record a second instance writes carries neither: it leaks what the mask hides and joins no trace.

## Examples

```ts title="Avoid"
// src/features/payments/infrastructure/stripe/payment-gateway.adapter.ts
import pino from 'pino';

const logger = pino({ name: 'payments' });
```

```ts title="Prefer"
// src/root/logger.ts
import pino from 'pino';
import { maskLine } from '../libs/masking';
import { mixInTraceId } from '../libs/tracing';

export const logger = pino({ mixin: mixInTraceId, hooks: { streamWrite: maskLine } });

// src/root/payments.ts
const paymentGateway = new PaymentGatewayAdapter(stripe, logger.child({ module: 'payments' }));
```
