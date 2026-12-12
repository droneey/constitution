---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: time-limit
with:
- accounts
tightens: null
---

Every **session**'s absolute **time limit** of twenty hours or less ends in a **sign-in**
that keeps every input the **person** made.

## Why

An absolute limit nobody can extend, set short by a standard,
loses the work on the screen unless the sign-in keeps it — WCAG 2.2, Timing Adjustable.

## Examples

```pseudo title="Avoid"
onSessionEnded(function()
  navigation.replace(SignInScreen))  # the half-filled claim form is gone
```

```pseudo title="Prefer"
onSessionEnded(function()
  showDialog(SignInDialog(onSignedIn: function(session) currentSession.replace(session))))
```
