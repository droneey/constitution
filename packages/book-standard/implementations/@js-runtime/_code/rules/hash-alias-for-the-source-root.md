---
level: must
fact-type: artefact-has-name
about:
  role: artefact
  concept: source
with: []
tightens: null
---

The **source** root is reached by subpath imports:
`"#/*": "./${parameter.source-folder}/*"` in `imports` of `package.json`,
the one place an alias is declared.
A **tool** that cannot read `imports` mirrors it word for word.
No **package** others install ships a `#/` specifier:
its build rewrites each to a relative **path** with its **extension**.

## Why

A relative climb breaks when its file moves,
an alias a tool declares itself drifts from the runtime's,
and a shipped `#/` fails on a consumer's first import — package.json subpath imports.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/routes/show-order.ts
import { formatMoney } from '../../../../shared/money/format-money';
```

```ts title="Prefer"
// src/features/orders/presentation/routes/show-order.ts
import { formatMoney } from '#/shared/money/format-money';
```

```js title="Avoid"
// dist/format/format-money.js
import { roundToCent } from '#/rounding/round-to-cent';
```

```js title="Prefer"
// dist/format/format-money.js
import { roundToCent } from '../rounding/round-to-cent.js';
```
