---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: import
with: []
tightens: null
---

Every **import** in **shadcn source** names the project's alias,
as the `aliases` of `components.json` give it.
Those `aliases` point at the kit's **folders**.

## Why

Imports left as the generator wrote them break where the project's alias differs,
and the shadcn CLI places each component it adds
and rewrites its imports by the `aliases` of `components.json`,
so a wrong alias there sends every next component out of the kit.

## Examples

```tsx title="Avoid"
// src/libs/ui/components/button.tsx
import { cn } from '@/lib/utils';
```

```tsx title="Prefer"
// src/libs/ui/components/button.tsx
import { cn } from '@/libs/ui/cn';
```
