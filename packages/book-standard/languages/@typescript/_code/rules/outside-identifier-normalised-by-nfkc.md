---
level: must
fact-type: value-derived-from-value
about: {role: origin, concept: access-identifier}
with: []
tightens: outside-identifier-takes-one-normal-form
---

While no standard fixes its form, every **access identifier** in **outside input** is normalised as `value.normalize('NFKC').toLowerCase().normalize('NFKC')`.

## Why

Two spellings of one identifier, another Unicode form or another case, otherwise pass a check made on one of them, lower-casing can undo the NFKC form made before it, and JavaScript has no full case fold, so its lower-casing is the fold — the Unicode Standard, section 3.13, and Unicode Standard Annexes #15 and #31.

## Examples

```ts title="Avoid"
export const checkIsAdmin = (username: string, admins: ReadonlySet<string>): boolean =>
  admins.has(username.toLowerCase());
```

```ts title="Prefer"
export const checkIsAdmin = (username: string, admins: ReadonlySet<string>): boolean =>
  admins.has(username.normalize('NFKC').toLowerCase().normalize('NFKC'));
```
