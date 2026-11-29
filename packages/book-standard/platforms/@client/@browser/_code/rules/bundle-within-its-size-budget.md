---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: bundle}
with: []
tightens: null
---

Each **bundle** the **tab** loads stays within the **size** budget the project sets for its entry. Each entry has a budget of its own, never one shared by the whole **output**.

## Why

Size grows one dependency at a time, and only a budget notices the change that crosses the line before people on slow networks and devices do, while a budget for the whole output lets one entry grow at another's expense.

## Examples

```json title="Avoid"
[
  { "name": "everything", "path": "dist/**/*.js", "limit": "900 kB" }
]
```

```json title="Prefer"
[
  { "name": "storefront", "path": "dist/assets/storefront-*.js", "limit": "180 kB" },
  { "name": "checkout", "path": "dist/assets/checkout-*.js", "limit": "120 kB" }
]
```
