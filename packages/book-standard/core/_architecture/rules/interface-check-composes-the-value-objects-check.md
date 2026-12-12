---
level: should
fact-type: code-calls-code
about:
  role: caller
  concept: interface-check
with: []
tightens: null
---

Every **stricter check an interface asks for** of a **value** composes the **value object**'s check
and never restates it.

## Why

A check restated at an interface drifts from the value object's,
so the interface accepts a value the domain model refuses or refuses one it accepts.

## Examples

```pseudo title="Avoid"
# users/presentation/components/sign-up-form/sign-up-form.schema
let signUpFormSchema = schema({
  email: text().maxLength(SIGN_UP_FIELD_WIDTH).pattern(/^[^@]+@[^@]+$/),
})
```

```pseudo title="Prefer"
# users/presentation/components/sign-up-form/sign-up-form.schema
let signUpFormSchema = schema({
  email: text().maxLength(SIGN_UP_FIELD_WIDTH).check(Email.create),
})
```
