---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: address
with: []
tightens: null
---

Every server an **address** in **outside input** names is reached only once allowlisted, or, its names unknown in advance, once public. A server whose names can be known in advance is reached only from the **program**'s own allowlist. Such servers include a callback to notify, a file to fetch and a **link** to preview. A server whose names cannot be known in advance is reached only when the **address** its name resolves to, checked as the **connection** opens, is public: neither multicast nor marked not globally reachable by the IANA special-purpose address registries, every IPv6 form that embeds an IPv4 **address** being read as that IPv4 **address**. A redirect the **program** follows from one of these servers is reached only by the same check.

## Why

Whoever chooses the address chooses what the program reaches on their behalf, such as the program's own network or the cloud's metadata endpoint, which its callers cannot reach themselves, and a server that passed the check answers with a redirect to any of them — OWASP's SSRF Prevention Cheat Sheet.

## Examples

```pseudo title="Avoid"
# webhooks/infrastructure/http/subscriber-notifier.adapter
function notify(subscription, event, context)
  call http.post(subscription.callbackUrl, event, context)
```

```pseudo title="Prefer"
# webhooks/infrastructure/http/subscriber-notifier.adapter
function notify(subscription, event, context)
  let checkIsAllowed = function(url)
    return allowedCallbackHosts.has(url.host)

  if not checkIsAllowed(subscription.callbackUrl) then
    throw new CallbackHostNotAllowedError(subscription.callbackUrl.host)

  call http.post(subscription.callbackUrl, event, {
    followRedirect: checkIsAllowed,
    signal: context.signal,
  })
```
