---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: occurrence
  concept: access
with: []
tightens: null
---

Every **access** changes only the fields of an object its caller may change.

## Why

A caller allowed to change an object is not allowed every field of it, and one field too many lets it raise its own rights or change what others own.

## Examples

```pseudo title="Avoid"
# accounts/domain/account/transitions/account.transitions
type ProfileChanges = {
  displayName?: DisplayName,
  locale?: Locale,
  role?: Role,   # the person raises their own role
  plan?: Plan
}

function changeProfile(account, changes: ProfileChanges)
  return { ...account, ...changes }
```

```pseudo title="Prefer"
# accounts/domain/account/transitions/account.transitions
type ProfileChanges = {
  displayName?: DisplayName,
  locale?: Locale
}

function changeProfile(account, changes: ProfileChanges)
  return { ...account, ...changes }
```
