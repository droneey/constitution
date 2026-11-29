---
level: must
fact-type: parse-parses-value
about: {role: from, concept: run-config-file}
with: []
tightens: outside-value-parsed-where-it-enters
---

Every constraint between fields of the **config file** is checked when the **file** is read. It is checked before the **program** acts on any of the **file**, never at the point of use.

## Why

An impossible combination found mid-run fails after part of the work is done, far from the line that caused it — fail fast.

## Examples

```pseudo title="Avoid"
let backupConfigSchema = closed {
  everyDays: integer,
  retentionDays: integer,
}

function runBackup(config, context)
  call copyDatabase(config, context)

  if config.retentionDays < config.everyDays then
    throw new RetentionShorterThanScheduleError()
```

```pseudo title="Prefer"
let backupConfigSchema = closed {
  everyDays: integer,
  retentionDays: integer,
} where retentionDays >= everyDays

function runBackup(config, context)
  call copyDatabase(config, context)
```
