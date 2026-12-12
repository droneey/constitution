---
level: must
fact-type: processing-consent-allows-processing
about:
  role: processing
  concept: processing
with: []
tightens: null
---

Every **processing** that needs **processing consent** waits
until the **person** consents to its purpose.
Until then nothing is stored on or read from their device for it, no **identifier** is set,
and no **request** reaches its third party, such as an embedded video, a map, a chat box,
a social button or an advertising pixel.

## Why

A product that tracks first and asks later has already taken the choice from the person.

## Examples

```pseudo title="Avoid"
# presentation/consent/start
loadScript(analyticsScriptUrl)  # tracks before anyone was asked
showConsentBanner()
```

```pseudo title="Prefer"
# presentation/consent/start
showConsentBanner()

onConsentGiven("analytics", function()
  loadScript(analyticsScriptUrl))
```
