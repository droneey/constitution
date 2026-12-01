---
level: must
fact-type: book-standard/artefact-imports-artefact
about:
  role: importer
  concept: book-standard/module
with: []
tightens: null
---

No **module** of a package under `packages/@design/` imports a design platform, `browser` or `cli`, through `../`, and in the browser platform only the **modules** of its icons import `lucide-react` and only those of its popover import `@base-ui/react`. Imports of sibling packages through `../` are not followed, and each platform's `style-dictionary.config.ts` and the tokens' resolver are type-checked.

## Why

The tokens are the one source both platforms read, so a platform that read the other, or the tokens that read a platform, would tie their releases together. One icon set and one popover keep the browser platform's look in one place each. Those config files sit outside the source folder the book's `include` names.

## Examples

```ts title="Avoid"
// packages/@design/cli/src/theme.ts
import { palette } from '../browser/src/palette.ts';
```
