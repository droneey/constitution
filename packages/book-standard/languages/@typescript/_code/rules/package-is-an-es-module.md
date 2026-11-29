---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: package}
with: []
tightens: null
---

No **file** uses `require`, `module.exports`, `__dirname`, `import … = require()` or `export =`. Every **package** is an ES **module**. Exempt: a **configuration file** that a **tool** cannot load as an ES **module**, which its **chapter** names.

## Why

One module system gives every import one meaning and one resolution in the program, its specs and its tools; CommonJS brings a second loader whose interop changes what an import returns.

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
