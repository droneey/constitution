---
level: must
fact-type: code-lies-in-code
about:
  role: whole
  concept: package
with: []
tightens: null
---

Every **package** is an ES **module**, with no `require`, `module.exports`, `__dirname`,
`import … = require()` or `export =`.
Every **module** exports by **name**, never by default.
No **type** of the **program** is declared ambient.
Exempt: a **configuration file** a **tool** cannot load as ESM,
and a default export a **framework** or a **tool** reads, under a **suppression**.

## Why

One module system gives every import one meaning, a default export takes a new name at each import,
and an ambient type reaches every file unseen — ECMAScript modules.

## Examples

```ts title="Avoid"
// src/features/invoices/infrastructure/pdf/invoice-template.ts
const { readFileSync } = require('node:fs');

module.exports = {
  invoiceTemplate: readFileSync(`${__dirname}/invoice.html`, 'utf8'),
};
```

```ts title="Prefer"
// src/features/invoices/infrastructure/pdf/invoice-template.ts
import { readFileSync } from 'node:fs';

export const invoiceTemplate = readFileSync(new URL('invoice.html', import.meta.url), 'utf8');
```

```ts title="Avoid"
// src/features/orders/application/use-cases/commands/cancel-order.use-case.ts
export default ({ orderRepository }: CancelOrderDependencies) => createCancelOrderHandler(orderRepository);
```

```ts title="Prefer"
// src/features/orders/application/use-cases/commands/cancel-order.use-case.ts
export const createCancelOrder = ({ orderRepository }: CancelOrderDependencies) =>
  createCancelOrderHandler(orderRepository);
```
