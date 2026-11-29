---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: package}
with: [distribution]
tightens: null
---

No **package** others install, whether a **distributed package** or one they install from elsewhere, such as a git URL or a tarball, ships a `#/` specifier. Its build rewrites each to a relative **path** that names its **file** and **extension**.

## Why

The compiler leaves the specifier as written, older release lines of the runtimes still in support resolve no folder and no `#/` specifier, and some runtimes read a `#/` only through a `tsconfig.json`, so a consumer fails on its first import.

## Examples

```js title="Avoid"
// dist/format/format-money.js
import { roundToCent } from '#/rounding/round-to-cent';
```

```js title="Prefer"
// dist/format/format-money.js
import { roundToCent } from '../rounding/round-to-cent.js';
```
