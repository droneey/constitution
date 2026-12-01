---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: value-object
with: []
tightens: null
---

Every **value object** checks the **invariants** without which a rule of the **domain model** would compute a wrong answer, and no more: a **stricter check an interface asks for**, as a required field, a **format** hint or a stricter **pattern**, is the **interface**'s own.

## Why

A value object that checks what one interface wants refuses, through every other door, a value the domain model would accept, and changes whenever that interface's wishes do.

## Examples

```pseudo title="Avoid"
# users/domain/user/value-objects/email.value-object
function create(text)
  if not text.contains("@") then
    throw new InvalidEmailError()

  if text.length > signUpFieldWidth then
    throw new EmailTooLongError()

  return { address: text }
```

```pseudo title="Prefer"
# users/domain/user/value-objects/email.value-object
function create(text)
  if not text.contains("@") then
    throw new InvalidEmailError()

  return { address: text }

# users/presentation/components/sign-up-form/sign-up-form.schema
let signUpFormSchema = schema({
  email: text().maxLength(signUpFieldWidth).check(Email.create)
})
```
