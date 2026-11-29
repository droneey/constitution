---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: output}
with: [contracts]
tightens: null
---

Every `--json` **output**, a **shared format** for the scripts that parse it, loses a field only after a release that marked it deprecated. It renames or retypes one only after a release that offered the new form beside the old.

## Why

Scripts read the fields of that output, and a field that disappears or changes its type sends them wrong at the next upgrade without a word — the expand–contract pattern.

## Examples

```ts title="Avoid"
export type OrderJson = {
  readonly number: string;
  readonly state: OrderStatus; // replaced status in one release
};
```

```ts title="Prefer"
export type OrderJson = {
  readonly number: string;
  readonly state: OrderStatus;
  /** @deprecated Since 2.4: read state; removed in 3.0. */
  readonly status: OrderStatus;
};
```
