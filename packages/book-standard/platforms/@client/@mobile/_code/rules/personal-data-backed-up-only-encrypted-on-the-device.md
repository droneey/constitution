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

Every piece of **personal data** the **app** lets into the device's backups goes only into a backup encrypted on the device. Exempt: **personal data** the **app** keeps on a system that lets no **app** require that encryption.

## Why

A backup not encrypted on the device can be read wherever it is kept, such as in the cloud account it goes to, so it hands the data to whoever reads it there.

## Examples

```xml title="Avoid"
<!-- app/src/main/res/xml/data_extraction_rules.xml -->
<data-extraction-rules>
    <cloud-backup> <!-- backed up in clear from a phone with no screen lock -->
        <include domain="database" path="notes.db" />
    </cloud-backup>
</data-extraction-rules>
```

```xml title="Prefer"
<!-- app/src/main/res/xml/data_extraction_rules.xml -->
<data-extraction-rules>
    <cloud-backup disableIfNoEncryptionCapabilities="true">
        <include domain="database" path="notes.db" />
    </cloud-backup>
</data-extraction-rules>
```
