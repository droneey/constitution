---
level: must
fact-type: failure-carried-by-value
about: {role: carrier, concept: error}
with: []
tightens: null
---

Every **field**'s **error** says what is wrong and how to put it right, such as the **format** expected or the range allowed. Exempt: a hint that would weaken security or defeat the purpose of the **field**, such as which part of a sign-in was wrong or the answer to a test's question.

## Why

An error that only says the value is invalid leaves the person guessing until they give up — WCAG 2.2, Error Suggestion.

It builds on `failure-shown-as-what-happened-and-what-next`.

## Examples

```pseudo title="Avoid"
let lineForm = schema({
  quantity: Integer(min: 1, max: 99, message: "Invalid quantity"),
  giftEmail: Email(message: "Invalid email")
})
```

```pseudo title="Prefer"
let MAX_LINE_QUANTITY = 99

let lineForm = schema({
  quantity: Integer(min: 1, max: MAX_LINE_QUANTITY, message: "Enter a quantity from 1 to 99"),
  giftEmail: Email(message: "Enter an email like ana@example.com")
})
```
