---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: program
with: []
tightens: null
---

All data the **program** keeps only in the **tab**'s storage is kept in storage the browser was
asked to persist.
Such data includes an offline draft and a queued **write**,
and the **program** asks by `navigator.storage.persist()` when its **user** first saves such data.

## Why

A browser short of space evicts the storage it was not asked to keep,
and data held nowhere else is then lost without a trace.

## Examples

```ts title="Avoid"
export const saveOrderDraft = async (draft: OrderDraft): Promise<void> => {
  await drafts.put(draft); // storage the browser may evict
};
```

```ts title="Prefer"
export const saveOrderDraft = async (draft: OrderDraft): Promise<void> => {
  if (!(await navigator.storage.persisted())) {
    await navigator.storage.persist();
  }
  await drafts.put(draft);
};
```
