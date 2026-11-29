---
level: must
fact-type: code-maps-value
about: {role: mapper, concept: code}
with: []
tightens: dependency-failure-mapped-where-it-is-wrapped
---

All **code** that writes to a **store** maps every violation of a constraint of the **store** that holds an **invariant** to an **expected failure** of the **program**'s own, never passing it on as a **defect**.

## Why

A violation left unmapped reaches the caller as a defect, so a name taken or a reference removed by a race past the command's check is shown as a crash, instead of a failure its command runs again from its load.

## Examples

```pseudo title="Avoid"
# accounts/infrastructure/database/user-repository.adapter
function insertUser(tx, user)
  await tx.insert(UserSchema, convertToUserRow(user))  # a taken email reaches the caller as a defect
```

```pseudo title="Prefer"
# accounts/infrastructure/database/user-repository.adapter
function insertUser(tx, user)
  try
    await tx.insert(UserSchema, convertToUserRow(user))
  catch UniqueViolation as violation
    throw new LostRaceError(user.id, { cause: violation })
```
