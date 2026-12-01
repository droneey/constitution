---
level: should
fact-type: value-has-measure
about:
  role: value
  concept: model-prompt
with: []
tightens: null
---

Every **prompt** keeps the same prefix, byte for byte, between the **calls** of its **model task**. Its parts run from the least changing to the most, **model tool** definitions, instructions and examples before **documents** and the conversation, and a **value** that changes on each **call**, such as the **time**, comes after the prefix.

## Why

A provider's cache matches only an exact prefix, and a value that changes near its start makes every call pay the full price and latency of the whole prompt.

## Examples

```pseudo title="Avoid"
let prompt = {
  system: "Today is " + clock.readTime() + ". " + supportInstructions,
  tools: supportTools,
  messages: conversation.turns,
}
```

```pseudo title="Prefer"
let prompt = {
  tools: supportTools,
  system: supportInstructions,
  messages: conversation.turns + [
    { role: "user", content: "Today is " + clock.readDate() + "." },
  ],
}
```
