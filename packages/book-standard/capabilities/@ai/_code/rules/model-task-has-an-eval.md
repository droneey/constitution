---
level: must
fact-type: eval-measures-model-task
about:
  role: task
  concept: model-task
with: []
tightens: null
---

Every **model task** has an **eval**, measured as statistics, not as a test that passes. Its **eval cases** come from real use and its **model task**'s known **failures**. Its **score** is reported with its standard error, clustered where **eval cases** share a source. Every **change** it measures is compared with its baseline as paired differences over the same **eval cases**. The **eval** of a **model task** that reads **outside input** attacks it with instructions hidden in that input, and passes only when the **model output** ignores them. The task's **calls** in production are sampled and graded or read each period the project sets, **failures**, refusals and outliers first. Exempt: from the second sentence, the **eval** of a **model task** not yet in use, which draws its cases from the inputs that task is built for.

## Why

A language model's behaviour cannot be read from the code and changes between runs, so a change of prompt or model that makes it worse ships unseen unless measured cases, with error bars and paired comparisons, tell it from noise, and real use meets inputs no eval foresaw — Anthropic, "Adding error bars to evals" (2024).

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
