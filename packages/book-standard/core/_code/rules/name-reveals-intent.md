---
level: should
fact-type: name-conveys-meaning
about: {role: name, concept: name}
with: []
tightens: null
---

Every **name** says what its thing is for.

## Why

Code is read far more often than it is written, and every reader of a name that hides its purpose looks the purpose up again, or guesses it wrong.

## Examples

```pseudo title="Avoid"
let d = 7

if u.flg then
  sndRmd(u, d)
```

```pseudo title="Prefer"
let trialDays = 7

if user.isOnTrial then
  sendTrialReminder(user, trialDays)
```
