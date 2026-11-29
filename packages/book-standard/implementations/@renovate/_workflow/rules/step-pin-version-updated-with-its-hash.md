---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: download}
with: []
tightens: null
---

Every Renovate update to the full commit hash pinning another repository's step, a **download**, changes the version beside it in the same **change**. That version stands in the **comment** beside the hash.

## Why

A version left behind beside a new hash tells its reader a release the step no longer runs. It builds on `download-pinned-to-its-version`, which lies in another slice.

## Examples

```json title="Avoid"
{
  "extends": ["config:recommended", "helpers:pinGitHubActionDigests"]
}
```

```json title="Prefer"
{
  "extends": ["config:recommended", "helpers:pinGitHubActionDigestsToSemver"]
}
```
