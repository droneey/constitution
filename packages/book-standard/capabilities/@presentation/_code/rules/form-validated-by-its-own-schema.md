---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: form}
with: []
tightens: null
---

Every **form** checks its **fields** and shapes what it sends by one **schema** of its own.

## Why

A form checked by other rules than those that shape what it sends lets through input the send then refuses, or refuses input the send would take.

## Examples

```pseudo title="Avoid"
function onSubmit(values)
  if not values.email.contains("@") then
    return showFieldError("email", "Enter an email like ana@example.com")

  call signUp(parseSignUpInput(values))
```

```pseudo title="Prefer"
let MIN_PASSWORD_LENGTH = 8

let signUpForm = schema({
  email: Email(message: "Enter an email like ana@example.com"),
  password: Text(minLength: MIN_PASSWORD_LENGTH, message: "Use at least 8 characters")
})

function onSubmit(values)
  let parsed = signUpForm.parse(values)

  when parsed
    is Invalid then showFieldErrors(parsed.problems)
    is Valid then call signUp(parsed.value)
```
