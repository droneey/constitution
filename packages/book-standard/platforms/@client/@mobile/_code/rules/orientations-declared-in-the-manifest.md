---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: app-manifest}
with: []
tightens: null
---

Every **app manifest** declares both portrait and landscape for its **app**.

## Why

An orientation locked for the whole app in its app manifest turns every screen away from a person whose device is mounted the other way — WCAG 2.2, Orientation.

It builds on `orientation-never-locked`.

## Examples

```xml title="Avoid"
<!-- Info.plist -->
<key>UISupportedInterfaceOrientations</key>
<array>
    <string>UIInterfaceOrientationPortrait</string> <!-- locks every screen upright -->
</array>
```

```xml title="Prefer"
<!-- Info.plist -->
<key>UISupportedInterfaceOrientations</key>
<array>
    <string>UIInterfaceOrientationPortrait</string>
    <string>UIInterfaceOrientationLandscapeLeft</string>
    <string>UIInterfaceOrientationLandscapeRight</string>
</array>
```
