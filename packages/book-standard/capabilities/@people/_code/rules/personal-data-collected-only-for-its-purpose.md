---
level: must
fact-type: artefact-justified-by-need
about:
  role: artefact
  concept: personal-data
with: []
tightens: null
---

All **personal data** is collected, and every access to it is asked for, only as far as a stated purpose needs.

## Why

Data collected beyond what a purpose needs can leak, be misused and must be found for every request, though nothing needed it — data minimisation.

## Examples

```pseudo title="Avoid"
# newsletter/application/use-cases/commands/subscribe.use-case
type SubscribeInput = {
  email: Email,
  birthDate: Date,
  phone: Phone
}
```

```pseudo title="Prefer"
# newsletter/application/use-cases/commands/subscribe.use-case
type SubscribeInput = {
  email: Email
}
```
