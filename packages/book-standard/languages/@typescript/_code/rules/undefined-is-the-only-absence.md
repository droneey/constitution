---
level: must
fact-type: value-written-in-format
about: {role: value, concept: absence}
with: []
tightens: absence-spelled-by-one-value
---

Every **absence** is spelled `undefined`, never `null`. Exempt: a `null` that an **outside format** or an API the **code** calls uses, such as `Object.create(null)` or a **signature** a **library** imposes, and its comparison there.

## Why

One spelling of absence means one check everywhere, and a second spelling slips past the check written for the first.

## Examples

```ts title="Avoid"
export type Customer = {
  readonly id: CustomerId;
  readonly phone: PhoneNumber | null;
};
```

```ts title="Prefer"
export type Customer = {
  readonly id: CustomerId;
  readonly phone?: PhoneNumber;
};
```
