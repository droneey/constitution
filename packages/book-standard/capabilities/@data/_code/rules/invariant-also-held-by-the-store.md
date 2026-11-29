---
level: must
fact-type: store-holds-invariant
about: {role: invariant, concept: invariant}
with: []
tightens: null
---

Every **invariant** over several **stored records** that the **store** can hold is also held by the **store**, where the **transaction** that could break it commits: by a constraint of the **store** where it can express one, such as a uniqueness or a reference, otherwise by a reservation. A check in the **code** made before the commit only answers earlier.

## Why

Two concurrent transactions each pass the code's check, each having seen the invariant hold, and store together what it forbids, since only the store sees their writes together.

## Examples

```pseudo title="Avoid"
# accounts/infrastructure/database/models/user.schema
let UserSchema = table("users", {
  id: text().primaryKey(),
  email: text().notNull()  # unique only by the check before the save
})
```

```pseudo title="Prefer"
# accounts/infrastructure/database/models/user.schema
let UserSchema = table("users", {
  id: text().primaryKey(),
  email: text().notNull().unique()
})
```
