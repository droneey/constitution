---
level: must
fact-type: function-returns-value
about: {role: value, concept: promise}
with: []
tightens: null
---

Every **promise** returned inside a `try` block or a `using` **declaration**'s scope is awaited where it is returned. It is written `return await`.

## Why

Without the `await`, the function leaves the block before the promise fulfils or rejects, so its `catch` never sees the rejection, its `finally` runs too soon and a `using` releases the resource the work still needs.

## Examples

```ts title="Avoid"
export const readOrderExport = async ({ path }: ReadOrderExportInput): Promise<string> => {
  await using file = await open(path);
  return file.readFile({ encoding: 'utf8' });  // the file closes before the read ends
};
```

```ts title="Prefer"
export const readOrderExport = async ({ path }: ReadOrderExportInput): Promise<string> => {
  await using file = await open(path);
  return await file.readFile({ encoding: 'utf8' });
};
```
