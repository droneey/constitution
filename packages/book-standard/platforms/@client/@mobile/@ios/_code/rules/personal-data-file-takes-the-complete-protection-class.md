---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: personal-data}
with: [people]
tightens: personal-data-at-rest-kept-in-the-protected-class
---

Every **device file** of **personal data** an iOS **app** stores takes the `complete` protection class, `completeUnlessOpen` instead where **work** in the background creates it while the device is locked, and `completeUntilFirstUserAuthentication` instead where such **work** opens it once it exists, to read or to **write**.

## Why

A file of a weaker class than its use needs is readable while the device is locked, by whoever holds the device or reads its storage.

## Examples

```swift title="Avoid"
func saveHealthRecord(_ record: Data, at url: URL) {
    FileManager.default.createFile(atPath: url.path(), contents: record)   // readable while the device is locked
}
```

```swift title="Prefer"
func saveHealthRecord(_ record: Data, at url: URL) {
    FileManager.default.createFile(
        atPath: url.path(),
        contents: record,
        attributes: [.protectionKey: FileProtectionType.complete]
    )
}
```
