---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: app
with: []
tightens: null
---

No iOS **app** tracks a **person** across other companies' **apps** and websites
until they allow it in the App Tracking Transparency prompt.
Such tracking includes reading the advertising **identifier**.

## Why

The prompt is where a person refuses tracking for every app at once,
and tracking before it acts against a choice they have not been asked yet.

It builds on `processing-waits-for-its-consent`.

## Examples

```swift title="Avoid"
func startAttribution() {
    attribution.start(advertisingIdentifier: ASIdentifierManager.shared().advertisingIdentifier)   // read before the prompt
}
```

```swift title="Prefer"
func startAttribution() async {
    guard await ATTrackingManager.requestTrackingAuthorization() == .authorized else { return }

    attribution.start(advertisingIdentifier: ASIdentifierManager.shared().advertisingIdentifier)
}
```
