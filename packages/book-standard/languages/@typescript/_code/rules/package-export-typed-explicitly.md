---
level: must
fact-type: code-declares-declaration
about: {role: declaration, concept: declaration}
with: [distribution]
tightens: null
---

In a **typed file**, every export of a **package** others install, whether a **distributed package** or one they install from elsewhere, such as a git URL or a tarball, states its **type** where its **declaration** needs one. That is a **function**'s return **type**, or the **type** of a **constant** whose **value** is no **literal**, so each **file**'s **declarations** are emitted from that **file** alone. Exempt: **test code** and a **configuration file**, which no **package** exports.

## Why

A type left to inference changes the declarations a consumer compiles against whenever a change inside a function widens what the compiler infers, and declarations that need inference can be emitted only by the whole compiler, never file by file.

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
