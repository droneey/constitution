---
level: should
fact-type: name-ends-with-word
about:
  role: name
  concept: error-name
with: []
tightens: null
---

Every **error name** ends in the **error suffix**, `${parameter.error-suffix}`,
the same for every **error** of the **program**.
Exempt: an **imposed name**.

## Why

An error named like a value is taken for one where it is caught, returned or logged,
and the reader opens its declaration to tell a failure from a result.

## Examples

```pseudo title="Avoid"
type OrderNotFound
type PaymentFailedException
type InvalidEmail
```

```pseudo title="Prefer"
type OrderNotFoundError
type PaymentFailedError
type InvalidEmailError
```
