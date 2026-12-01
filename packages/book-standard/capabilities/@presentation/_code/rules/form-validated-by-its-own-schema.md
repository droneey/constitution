---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: form
with: []
tightens: null
---

Every **form** checks its **fields** and shapes what it sends by one **schema** of its own. It validates each **field** first when it is left or the **form** is submitted, then on every input while it shows an **error**. It ignores a repeated submit while one is in flight. A submit on an invalid **form** answers with the **form**'s **errors**, never by a submit **control** disabled beforehand, and moves focus to the first invalid **field** or to a summary that links to each.

## Why

A form checked by other rules than those that shape what it sends lets through input the send refuses, and one that disables its submit, submits twice or leaves focus in place leaves the person unable to find or fix what holds them back — reward early, punish late, and WCAG 2.2, Error Identification.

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
