---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: enum}
with: []
tightens: null
---

No **enum** is declared `const enum`.

## Why

A tool that compiles one file at a time cannot inline a `const enum` declared in another, so the program breaks under one compiler and runs under the next.

## Examples

```ts title="Avoid"
export const enum Currency {
  Eur = 'EUR',
  Usd = 'USD',
}
```

```ts title="Prefer"
export enum Currency {
  Eur = 'EUR',
  Usd = 'USD',
}
```
