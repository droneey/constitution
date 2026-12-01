---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: proxy-tool-server
with: []
tightens: null
---

Every **proxy tool server** asks the **user** to approve each client before forwarding it to the third party's authorization.

## Why

The third party's cookie of an earlier approval otherwise sends an authorization code to an attacker's registered redirect — the confused deputy of MCP's security best practices.

## Examples

```pseudo title="Avoid"
function authorize(request, user)
  let client = clients.find(request.query.client_id)

  return redirect(buildThirdPartyAuthorizeUrl(client, request.query))
```

```pseudo title="Prefer"
function authorize(request, user)
  let client = clients.find(request.query.client_id)

  if not clientApprovals.contains(user.id, client.id) then
    return renderClientApprovalPage(client, request.query)

  return redirect(buildThirdPartyAuthorizeUrl(client, request.query))
```
