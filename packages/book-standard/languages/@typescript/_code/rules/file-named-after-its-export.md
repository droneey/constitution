---
level: should
fact-type: artefact-named-after-artefact
about:
  role: named
  concept: file
with: []
tightens: null
---

Every **file** of **production code** is named after what it exports.
A **file** of several exports is named after the **unit** they form.
Exempt: a **surface**, an **entry file**,
and a **name** a **framework** or a **tool** reads by its spelling, which its **chapter** names.

## Why

A file named otherwise is not found by the name of what it holds,
so a reader who knows the thing searches the folder for its file.

## Examples

```ts title="Avoid"
// src/libs/collections/helpers.ts
export const chunk = <TItem>(items: readonly TItem[], size: number): TItem[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
```

```ts title="Prefer"
// src/libs/collections/chunk.ts
export const chunk = <TItem>(items: readonly TItem[], size: number): TItem[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
```
