---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: help
with: []
tightens: null
---

Every **help** opens with examples of its common use, before the full list of **flags**. Only what its **subcommand**, or the **program**, does comes before the examples.

## Why

Help that opens with the full list of flags buries the common case most readers came for, and people read examples before reference.

## Examples

```text title="Avoid"
Export orders as CSV.

Usage: shop orders export [options]

Options:
  --status <status>    only orders in this status
  --since <date>       only orders placed since this date
  -o, --output <file>  write to this file
  --json               print JSON instead of CSV
  -h, --help           print this help

Examples:
  shop orders export --status paid -o paid.csv
```

```text title="Prefer"
Export orders as CSV.

Examples:
  shop orders export --status paid -o paid.csv
  shop orders export --since 2026-01-01 --json

Usage: shop orders export [options]

Options:
  --status <status>    only orders in this status
  --since <date>       only orders placed since this date
  -o, --output <file>  write to this file
  --json               print JSON instead of CSV
  -h, --help           print this help
```
