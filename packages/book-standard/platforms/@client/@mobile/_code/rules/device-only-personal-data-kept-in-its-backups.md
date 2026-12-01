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

Every piece of **personal data** that lives only on the device stays in the device's backups. Exempt: **personal data** that is a **credential**, a **token** or a key the **app** keeps only on the device; data encrypted by such a key, which no restore can read; and data kept out of a backup the system cannot encrypt on the device, such as one made on a device with no screen lock.

## Why

Data that lives only on the device is lost with the device unless its backup keeps it.

## Examples

```xml title="Avoid"
<!-- app/src/main/AndroidManifest.xml -->
<application
    android:allowBackup="false"
    android:label="@string/app_name"> <!-- the journal, kept only on the device, is lost with it -->
</application>
```

```xml title="Prefer"
<!-- app/src/main/AndroidManifest.xml -->
<application
    android:dataExtractionRules="@xml/data_extraction_rules"
    android:label="@string/app_name">
</application>

<!-- app/src/main/res/xml/data_extraction_rules.xml -->
<data-extraction-rules>
    <cloud-backup disableIfNoEncryptionCapabilities="true">
        <include domain="database" path="journal.db" />
    </cloud-backup>
</data-extraction-rules>
```
