---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: language-model}
with: []
tightens: null
---

Every **language model** the **program** may call, and each **setting** shaping its **output**, is fixed in the **artefact** or its **prompt** version. It is never read from **environment variables** or another **store**. Exempt: a choice among the **language models** and the **settings** so fixed that a **person** or a team makes, such as one a **store** holds.

## Why

A language model or a setting read from environment variables or a store other than an unchanging prompt version changes outside every check, so the program answers differently with no change anyone reviewed.

## Examples

```pseudo title="Avoid"
let ticketSummaryCall = {
  model: env("SUMMARY_MODEL"),
  temperature: number(env("SUMMARY_TEMPERATURE")),
  maxOutputTokens: 300,
}
```

```pseudo title="Prefer"
let ticketSummaryCall = {
  model: "writer-2025-06-01",
  temperature: 0.2,
  maxOutputTokens: 300,
}
```
