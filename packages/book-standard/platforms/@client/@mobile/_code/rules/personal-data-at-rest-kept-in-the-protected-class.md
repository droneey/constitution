---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: personal-data
with:
- people
tightens: null
---

Every file of **personal data** the **app** keeps takes the strongest class of file protection the system offers that leaves the file open to each **read** or **write** the **app** makes of it, such as by **work** in the background while the device is locked. Exempt: a file its **user** asks the **app** to save to a place they choose.

## Why

A device that is lost, backed up to another account or read by another app gives up whatever the app left outside the strongest protection.

## Examples

```swift title="Avoid"
func saveWorkoutSamples(_ samples: Data, to url: URL) throws {
    try samples.write(to: url, options: .atomic)   // takes the default class, weaker than this work allows
}
```

```swift title="Prefer"
func saveWorkoutSamples(_ samples: Data, to url: URL) throws {
    // Why: samples arrive in the background while the device is locked, which the complete class refuses.
    try samples.write(to: url, options: [.atomic, .completeFileProtectionUnlessOpen])
}
```
