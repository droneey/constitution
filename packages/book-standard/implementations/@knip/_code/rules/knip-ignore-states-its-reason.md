---
level: must
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: suppression}
with: []
tightens: suppression-states-its-reason
---

Every entry a project adds to an `ignore…` option of knip, a **suppression**, carries its **reason**. An entry of any of them in `knip.jsonc`, such as `ignore`, `ignoreFiles`, `ignoreDependencies`, `ignoreBinaries`, `ignoreMembers`, `ignoreUnresolved` or `ignoreIssues`, carries it in a **comment** beside it.

## Why

These options are where knip is silenced, so an entry without its reason cannot be judged, and stays after the file, dependency or export it excused is gone.

## Examples

```jsonc title="Avoid"
// knip.jsonc
{
  "ignoreDependencies": ["@fontsource/inter"]
}
```

```jsonc title="Prefer"
// knip.jsonc
{
  "ignoreDependencies": [
    // Why: imported by src/styles/app.css, which knip does not read
    "@fontsource/inter"
  ]
}
```
