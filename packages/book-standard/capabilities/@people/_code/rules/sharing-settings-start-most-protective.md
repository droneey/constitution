---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: sharing-setting
with: []
tightens: null
---

Every **setting that shares or exposes a person's data** starts at its most protective, until the **person** changes it.

## Why

A person who never opens the settings is otherwise exposed by a default nobody chose for them — privacy by default.

## Examples

```pseudo title="Avoid"
# profiles/domain/profile/transitions/profile.transitions
function create(profileId, personId)
  return { id: profileId, personId, visibility: Public, wishlistShared: true }
```

```pseudo title="Prefer"
# profiles/domain/profile/transitions/profile.transitions
function create(profileId, personId)
  return { id: profileId, personId, visibility: Private, wishlistShared: false }
```

## Retention
