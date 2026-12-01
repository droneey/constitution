---
level: must
fact-type: occurrence-recorded-in-artefact
about:
  role: occurrence
  concept: processing-consent-choice
with: []
tightens: null
---

Every **processing consent choice** is recorded with its **time** and its purposes.

## Why

A choice left unrecorded cannot be proven the person's when the GDPR asks the program to show it.

## Examples

```pseudo title="Avoid"
# consent/application/use-cases/commands/record-consent-choice.use-case
function createRecordConsentChoice({ consentChoices })
  return function(input, context)
    await consentChoices.save({ visitorId: input.visitorId, accepted: input.accepted }, context)  # no time, no purposes
```

```pseudo title="Prefer"
# consent/application/use-cases/commands/record-consent-choice.use-case
function createRecordConsentChoice({ consentChoices, clock })
  return function(input, context)
    await consentChoices.save({
      visitorId: input.visitorId,
      kind: input.kind,
      purposes: input.purposes,
      madeAt: clock.readTime()
    }, context)
```
