---
level: must
fact-type: processing-consent-allows-processing
about:
  role: consent
  concept: processing-consent
with: []
tightens: null
---

Every withdrawn **processing consent** stops at once the **processing** it allowed.

## Why

A processing that goes on after its processing consent is withdrawn runs with no legal basis,
on data the person has taken back.

## Examples

```pseudo title="Avoid"
# consent/application/use-cases/commands/withdraw-consent.use-case
function createWithdrawConsent({ consentChoices, clock })
  return function(input, context)
    await consentChoices.save(withdrawal(input.visitorId, input.purpose, clock.readTime()), context)  # the tracker runs on until the next visit
```

```pseudo title="Prefer"
# consent/application/use-cases/commands/withdraw-consent.use-case
function createWithdrawConsent({ consentChoices, trackers, clock })
  return function(input, context)
    await consentChoices.save(withdrawal(input.visitorId, input.purpose, clock.readTime()), context)
    await trackers.stop(input.purpose, context)
```
