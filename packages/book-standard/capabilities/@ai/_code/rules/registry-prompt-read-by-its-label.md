---
level: must
fact-type: code-uses-value
about: {role: value, concept: model-prompt}
with: []
tightens: null
---

Every **prompt** the **program** takes from a **prompt registry** it reads by a label, never as the newest version saved.

## Why

A label moves to a version only when its eval passes, while the newest version is whatever was saved last, so a program reading it runs text nobody measured.

## Examples

```pseudo title="Avoid"
let triagePrompt = promptRegistry.get("triage-ticket", { version: "latest" })
```

```pseudo title="Prefer"
let triagePrompt = promptRegistry.get("triage-ticket", { label: "production" })
```
