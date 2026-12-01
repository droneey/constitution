---
level: must
fact-type: code-declares-declaration
about:
  role: declaration
  concept: declaration
with: []
tightens: null
---

Every **package** others import is checked as its consumers load it. Its exported generic or conditional **types** are proven by **type** **cases**. While others install it from outside its **repository**, such as from a **registry**, a git URL or a tarball, each export of its **production code** states its **type** where its **declaration** needs one, so declarations emit file by file, and it is type-checked under each supported runtime's resolution, never a bundler's.

## Why

An inferred export type changes the consumer's declarations unseen, a bundler's resolution passes an import a runtime refuses, and nothing else fails when a computed type changes — TypeScript isolatedDeclarations.

## Examples

```ts title="Avoid"
// packages/slugs/src/slugify.ts
/** Turns a title into the slug of its address. */
export const slugify = (title: string) =>
  title.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
```

```ts title="Prefer"
// packages/slugs/src/slugify.ts
/** Turns a title into the slug of its address. */
export const slugify = (title: string): string =>
  title.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
```

```json title="Avoid"
// packages/money/tsconfig.json
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler"
  }
}
```

```json title="Prefer"
// packages/money/tsconfig.json
{
  "compilerOptions": {
    "module": "nodenext"
  }
}
```
