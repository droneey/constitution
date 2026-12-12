---
level: must
fact-type: function-decides-on-value
about:
  role: value
  concept: sign-in-password
with: []
tightens: null
---

No **sign-in password** is held to a rule of composition,
such as a digit or a symbol it has to contain.

## Why

Composition rules push people to predictable passwords, such as a capital first and a digit last —
NIST SP 800-63B-4.

## Examples

```pseudo title="Avoid"
function checkChosenPassword(password, context)
  call checkPasswordLength(password)

  if breachedPasswords.contains(password, context)
    throw new BreachedPasswordError()

  if not password.containsDigit() or not password.containsSymbol()
    throw new PasswordTooSimpleError()
```

```pseudo title="Prefer"
function checkChosenPassword(password, context)
  call checkPasswordLength(password)

  if breachedPasswords.contains(password, context)
    throw new BreachedPasswordError()
```
