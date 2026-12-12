---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: request-state
with: []
tightens: null
---

Every **request state**, a `requestState`,
that steers **access** or an **MCP tool**'s **behaviour** is sealed by an HMAC or an AEAD,
and verified when it returns.

## Why

The state passes through the client, which may change it,
so a state trusted unchecked does whatever the client wrote into it.

## Examples

```pseudo title="Avoid"
function readRequestState(raw)
  return parseJson(base64Decode(raw))
```

```pseudo title="Prefer"
function readRequestState(raw)
  let opened = aeadOpen(requestStateKey, raw)

  if opened is <absent> then
    throw new RequestStateRefusedError()

  return parseJson(opened)
```
