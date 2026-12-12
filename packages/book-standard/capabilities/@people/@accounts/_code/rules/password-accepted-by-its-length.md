---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: sign-in-password
with: []
tightens: null
---

Every **sign-in password** is accepted from eight characters up to at least 64, never truncated,
and refused below eight.
A character is one Unicode code point, as NIST SP 800-63B-4 counts it.
Eight is the length floor NIST SP 800-63B-4 sets for a **password** used with another **factor**.

## Why

Length stops the passwords attackers try,
and a truncated password is weaker than the one its person chose — NIST SP 800-63B-4.

## Examples

```pseudo title="Avoid"
let MIN_PASSWORD_LENGTH = 8
let MAX_PASSWORD_LENGTH = 20

function acceptPassword(password)
  if listCodePoints(password).size < MIN_PASSWORD_LENGTH
    throw new PasswordTooShortError(MIN_PASSWORD_LENGTH)

  return password.take(MAX_PASSWORD_LENGTH)  # the rest is cut
```

```pseudo title="Prefer"
let MIN_PASSWORD_LENGTH = 8
let MAX_PASSWORD_LENGTH = 128

function checkPasswordLength(password)
  let length = listCodePoints(password).size

  if length < MIN_PASSWORD_LENGTH
    throw new PasswordTooShortError(MIN_PASSWORD_LENGTH)

  if length > MAX_PASSWORD_LENGTH
    throw new PasswordTooLongError(MAX_PASSWORD_LENGTH)
```
