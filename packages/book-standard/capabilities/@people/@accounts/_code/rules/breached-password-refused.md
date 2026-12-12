---
level: must
fact-type: function-decides-on-value
about:
  role: value
  concept: sign-in-password
with: []
tightens: null
---

Every **sign-in password** a **person** chooses is refused
when it appears in a list of breached **passwords**.

## Why

A breached password is the first one attackers try, whatever its length — NIST SP 800-63B-4.

## Examples

```pseudo title="Avoid"
function checkChosenPassword(password, context)
  call checkPasswordLength(password)
```

```pseudo title="Prefer"
function checkChosenPassword(password, context)
  call checkPasswordLength(password)

  if breachedPasswords.contains(password, context)
    throw new BreachedPasswordError()
```
