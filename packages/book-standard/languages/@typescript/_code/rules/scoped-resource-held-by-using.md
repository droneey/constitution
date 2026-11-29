---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: resource}
with: []
tightens: scoped-resource-released-by-the-scoped-form
---

Every **resource** whose life is one scope is held by `using` or `await using`. Such **resources** include a file handle, a **lock**, a temporary **folder** and a connection for one task.

## Why

A release written in a `finally` is forgotten on the next path added.

## Examples

```ts title="Avoid"
export const writeInvoicePdf = async ({ path, pdf }: WriteInvoicePdfInput): Promise<void> => {
  const file = await open(path, 'wx');
  try {
    await file.writeFile(pdf);
  } finally {
    await file.close();
  }
};
```

```ts title="Prefer"
export const writeInvoicePdf = async ({ path, pdf }: WriteInvoicePdfInput): Promise<void> => {
  await using file = await open(path, 'wx');
  await file.writeFile(pdf);
};
```
