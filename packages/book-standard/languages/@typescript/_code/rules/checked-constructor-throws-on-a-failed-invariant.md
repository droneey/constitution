---
level: must
fact-type: function-fails-with-failure
about:
  role: function
  concept: checked-constructor
with: []
tightens: null
---

Every **checked constructor** throws when the **invariant** fails.
It never returns a **value** in place of the one it builds.

## Why

A constructor that answers a failed check with a value hands its caller something that looks built,
so the failure passes on as data.

## Examples

```ts title="Avoid"
export const EmailAddress = {
  create: (value: string): EmailAddress | undefined => {
    const address = value.trim();
    return matchesEmailAddress(address) ? address : undefined;
  },
};
```

```ts title="Prefer"
export const EmailAddress = {
  /** @throws {InvalidEmailAddressError} when the value is no email address */
  create: (value: string): EmailAddress => {
    const address = value.trim();
    if (!matchesEmailAddress(address)) {
      throw new InvalidEmailAddressError(address);
    }
    return address;
  },
};
```
