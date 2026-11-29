---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: personal-data}
with: [people]
tightens: personal-data-at-rest-kept-in-the-protected-class
---

Every **device file** of **personal data** an Android **app** stores sits in its private, credential-encrypted storage, never in shared storage, and in its device-encrypted storage instead where **work** before the device's first unlock reads or writes it. Exempt: a **device file** its **user** asks the **app** to save to a place they choose or to the shared media and downloads the system offers.

## Why

Shared storage is read by other apps and by whoever connects the device, and device-encrypted storage opens before its user has unlocked the device once.

## Examples

```kotlin title="Avoid"
fun saveLabReport(context: Context, report: LabReport) {
    File(context.getExternalFilesDir(null), "lab-report-${report.id}.json")   // read by whoever connects the device
        .writeText(report.toJson())
}
```

```kotlin title="Prefer"
fun saveLabReport(context: Context, report: LabReport) {
    File(context.filesDir, "lab-report-${report.id}.json")
        .writeText(report.toJson())
}
```
