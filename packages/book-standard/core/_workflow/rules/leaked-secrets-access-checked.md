---
level: must
fact-type: activity-examines-occurrence
about:
  role: occurrence
  concept: access
with: []
tightens: null
---

Every **access** made with a **leaked secret** while it was exposed is checked.

## Why

Only the secret's access log says whether it was used,
and an access nobody checked is a breach nobody answers.

## Examples

```text title="Avoid"
14:02  payments API key pasted in a chat
14:05  key revoked, a new one issued; done
```

```text title="Prefer"
14:02  payments API key pasted in a chat
14:05  key revoked, a new one issued
14:30  the key's access log for 14:02-14:05
       checked: two calls, both from our
       billing hosts
```
