---
level: must
fact-type: value-has-type
about: {role: value, concept: business-value}
with: []
tightens: null
---

Every **business value** with an **invariant**, such as an email address, an amount in its currency or a percentage, is a **value object** of the **domain model**, never a mechanism of the **presentation** or of an **adapter**.

## Why

An invariant checked by a mechanism of one door is skipped by every other door into the program, and a value that breaks it reaches the business rules.

## Examples

```pseudo title="Avoid"
# users/presentation/bindings/commands/sign-up
function onSignUp(request, signUp, context)
  let text = request.body.email

  if not text.contains("@") then
    return badRequest(InvalidEmailError)

  call signUp({ email: text }, context)
```

```pseudo title="Prefer"
# users/domain/user/value-objects/email.value-object
type Email = { address: String }

function create(text)
  if not text.contains("@") then
    throw new InvalidEmailError()

  return { address: text }

# users/application/use-cases/commands/sign-up.use-case
function parseSignUpInput(body)
  return { email: Email.create(body.email) }

# users/presentation/bindings/commands/sign-up
function onSignUp(request, signUp, context)
  let input = parseSignUpInput(request.body)

  call signUp(input, context)
```
