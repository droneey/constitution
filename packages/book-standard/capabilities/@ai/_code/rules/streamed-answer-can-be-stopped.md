---
level: should
fact-type: call-carries-value
about: {role: value, concept: model-output}
with: [presentation]
tightens: null
---

Every **model output** streaming onto a **screen** can be stopped by the **person**, and stopping it cancels the **call** to the **language model**.

## Why

A person who sees an answer go wrong and cannot stop it waits and pays for the rest of it.

It builds on `outside-call-can-be-cancelled`.

## Examples

```pseudo title="Avoid"
function onAsk(question)
  for chunk in assistant.stream(question)
    appendToAnswer(chunk)
```

```pseudo title="Prefer"
function onAsk(question)
  let cancellation = createCancellation()
  setStopAnswer(cancellation.cancel)

  for chunk in assistant.stream(question, { cancellation })
    appendToAnswer(chunk)
```
