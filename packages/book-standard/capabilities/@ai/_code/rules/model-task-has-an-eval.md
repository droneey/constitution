---
level: must
fact-type: eval-measures-model-task
about: {role: task, concept: model-task}
with: []
tightens: null
---

Every **model task** has an **eval**.

## Why

A language model's behaviour cannot be read from the code, so without measured cases a change of prompt or model that makes it worse ships unseen.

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
