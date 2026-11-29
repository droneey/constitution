---
level: must
fact-type: artefact-has-name
about: {role: artefact, concept: source}
with: []
tightens: null
---

The **source** root is aliased `#/`. The alias is `"#/*": "./${parameter.source-folder}/*"` in `imports` of `package.json`, so a `#/<path>` specifier names `<path>` under its **package**'s ${parameter.source-folder}/.

## Why

An import from the source root written as a relative path climbs by its own file's depth, reads differently in every folder and breaks when its file moves; the compiler and a runtime that reads `imports` resolve `#/` from this one entry, a runtime that reads it only through `paths` resolves it from the mirror, and `#` is the prefix `imports` requires.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/routes/show-order.ts
import { formatMoney } from '../../../../shared/money/format-money';
```

```ts title="Prefer"
// src/features/orders/presentation/routes/show-order.ts
import { formatMoney } from '#/shared/money/format-money';
```
