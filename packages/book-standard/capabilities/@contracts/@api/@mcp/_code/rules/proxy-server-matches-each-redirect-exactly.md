---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: proxy-tool-server
with: []
tightens: null
---

Every **proxy tool server** matches each client's `redirect_uri` exactly.

## Why

A redirect matched by prefix sends the authorization code to whatever address shares the prefix.

## Examples

```pseudo title="Avoid"
function checkRedirect(client, redirectUri)
  if not redirectUri.startsWith(client.redirectUri) then
    throw new RedirectUriRefusedError(redirectUri)
```

```pseudo title="Prefer"
function checkRedirect(client, redirectUri)
  if not client.redirectUris.contains(redirectUri) then
    throw new RedirectUriRefusedError(redirectUri)
```
