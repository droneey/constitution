---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: personal-data
with:
- people
tightens: null
---

Every piece of **personal data** that a server of the project holds
and can restore is left out of the device's backups.

## Why

A backup restored to another device carries the person's data to a device
and an account they may not hold, though the server could have given it back.

## Examples

```swift title="Avoid"
func storeOrderHistory(_ history: Data, at url: URL) throws {
    try history.write(to: url, options: [.atomic, .completeFileProtection])   // restored to whatever device the backup reaches
}
```

```swift title="Prefer"
func storeOrderHistory(_ history: Data, at url: URL) throws {
    try history.write(to: url, options: [.atomic, .completeFileProtection])

    var storedURL = url
    var values = URLResourceValues()
    values.isExcludedFromBackup = true
    try storedURL.setResourceValues(values)
}
```
