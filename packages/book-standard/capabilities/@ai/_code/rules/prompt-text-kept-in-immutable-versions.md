---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: prompts-fixed-text
with: []
tightens: null
---

Every **prompt's fixed text** is an unchanging version, kept in the **repository** or in one **prompt registry**, never built from stored data. A **prompt** taken from a **prompt registry** is read by a label, never as the newest version saved.

## Why

The language model obeys this text as it would the program's code, so a prompt edited in place, or read as whatever was saved last, runs text no eval measured.

## Examples

```pseudo title="Avoid"
function triagePrompt(ticket)
  let instructions = adminSettings.get("triage_instructions")

  return { system: instructions, messages: [userMessage(ticket.body)] }
```

```pseudo title="Prefer"
let triageInstructions = readFile("prompts/triage-ticket.v14.md")

function triagePrompt(ticket)
  return { system: triageInstructions, messages: [userMessage(ticket.body)] }
```
