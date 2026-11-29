---
level: must
fact-type: code-uses-value
about: {role: value, concept: address}
with: []
tightens: null
---

Every server an **address** in **outside input** names, whose names cannot be known in advance, is reached only when the **address** its name resolves to, checked as the **connection** opens, is public: neither multicast nor marked not globally reachable by the IANA special-purpose address registries, every IPv6 form that embeds an IPv4 **address** being read as that IPv4 **address**.

## Why

Whoever chooses the address chooses what the program reaches on their behalf, such as the program's own network or the cloud's metadata endpoint, which its callers cannot reach themselves, and a server that passed the check answers with a redirect to any of them — OWASP's SSRF Prevention Cheat Sheet.

## Examples

```pseudo title="Avoid"
# links/infrastructure/http/link-previewer.adapter
function preview(url, context)
  return http.get(url, { signal: context.signal })
```

```pseudo title="Prefer"
# links/infrastructure/http/link-previewer.adapter
function preview(url, context)
  return http.get(url, {
    checkAddress: function(resolvedAddress)
      if not checkIsPublicAddress(resolvedAddress) then
        throw new PrivateAddressRefusedError(url.host),
    followRedirect: true,
    signal: context.signal,
  })
```
