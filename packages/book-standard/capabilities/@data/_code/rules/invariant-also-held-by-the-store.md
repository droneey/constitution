---
level: must
fact-type: store-holds-invariant
about:
  role: invariant
  concept: invariant
with: []
tightens: null
---

Every **invariant** over **stored records** that the **store** can hold is also held by the **store**, beside the check in the **code**. One over one **stored record** is declared there as a constraint, such as a required **value** or a range. One over several **stored records** is held where the **transaction** that could break it commits: by a constraint of the **store** where it can express one, such as a uniqueness or a reference, otherwise by a reservation. A check in the **code** made before the commit only answers earlier. All **code** that writes to a **store** maps every violation of a constraint of the **store** that holds an **invariant** to an **expected failure** of the **program**'s own, never passing it on as a **defect**.

## Why

Only the store sees every write, so a value written past the code's check, by a script, a fix by hand or a second program, lands unrefused where the store could have refused it, and two concurrent transactions that each pass the code's check store together what the invariant forbids; the corrupt data is found only when a later read fails on it.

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
