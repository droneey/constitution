---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: declaration
with: []
tightens: null
---

Every **declaration** a **package** publishes carries **documentation**. Exempt: a **declaration** of a **generated file**.

## Why

A package's caller reads its documentation in place of its code, so a published declaration with none sends every caller into the code behind it, and the caller comes to rely on what it finds there rather than on what the package promises — information hiding.

## Examples

```pseudo title="Avoid"
# durations/index
export function parseDuration(text) -> Duration | DurationFormatError
```

```pseudo title="Prefer"
# durations/index
/**
 * Reads a duration written as hours, minutes and seconds, such as `1h30m`.
 * Fails with DurationFormatError on any other text.
 */
export function parseDuration(text) -> Duration | DurationFormatError
```
