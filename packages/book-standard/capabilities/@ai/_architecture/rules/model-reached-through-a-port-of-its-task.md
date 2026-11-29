---
level: should
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: language-model}
with: []
tightens: null
---

Every **language model** is reached through a **port** of its **model task**, never through one of the model. The **port** is declared for one **model task** in the **feature**'s own **words**, such as one to summarise a ticket or to classify a message, never as a general **contract** of **prompts** and completions.

## Why

The task outlives its language model, so a port shaped as a model's prompts and completions changes with each model and leaves every caller to write the prompt its task needs — ports and adapters.

## Examples

```pseudo title="Avoid"
# support/application/contracts/language-model.port
type LanguageModelPort = {
  complete: function(prompt: Prompt, context: CallContext): Completion
}
```

```pseudo title="Prefer"
# support/application/contracts/ticket-summarizer.port
type TicketSummarizerPort = {
  summarize: function(ticket: Ticket, context: CallContext): TicketSummary
    fails with SummaryCutError | SummaryRefusedError
}
```
