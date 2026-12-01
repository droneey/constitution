---
level: must
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: text
with: []
tightens: null
---

No **text** that streams onto the **screen**, arriving in pieces into one place such as an **answer** generated as it streams or a log that follows its source, is announced piece by piece: it sits outside every **live region**, and what **assistive technology** hears of it is its start and its end, as two **status messages**.

## Why

A live region announces each change, and text streamed in hundreds of pieces becomes hundreds of interruptions.

## Examples

```pseudo title="Avoid"
function AssistantAnswer({ answer })
  return LiveRegion({ politeness: Polite }, answer.textSoFar)   # every piece announced
```

```pseudo title="Prefer"
function AssistantAnswer({ answer })
  return [
    Text(answer.textSoFar),
    LiveRegion({ politeness: Polite },
      answer.status is Streaming ? "Writing the answer" : "Answer ready")
  ]
```
