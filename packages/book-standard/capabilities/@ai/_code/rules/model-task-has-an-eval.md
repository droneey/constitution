---
level: must
fact-type: eval-measures-model-task
about:
  role: task
  concept: model-task
with: []
tightens: null
---

Every **model task** has an **eval** whose **score** is reported with its standard error.
Its **eval cases** come from real use and its **model task**'s known **failures**.
The **eval** of a **model task** that reads **outside input** attacks it with instructions hidden in
that input, to leak, to call a **model tool** or to change the **answer**,
and passes only when the **model output** ignores them.
Every grader that is a **language model** is checked against people's grades of a sample of the same
**eval cases**.
Every **eval** runs with the **model snapshot** and the **settings** the **program** pins
for its **model task**.
Exempt: from the second sentence, the **eval** of a **model task** not yet in use.

## Why

A language model's behaviour cannot be read from the code and changes between runs,
so a change of prompt or model that makes it worse ships unseen unless measured cases,
with error bars, tell it from noise, and real use meets inputs no eval foresaw — Anthropic,
"Adding error bars to evals" (2024).
An eval run with another model or other settings measures a program that never ships.

## Examples

```text title="Avoid"
support/
├── prompts/
│   ├── summarize-ticket.v6.md
│   └── triage-ticket.v14.md
└── evals/
    └── triage-ticket
```

```text title="Prefer"
support/
├── prompts/
│   ├── summarize-ticket.v6.md
│   └── triage-ticket.v14.md
└── evals/
    ├── summarize-ticket
    └── triage-ticket
```
