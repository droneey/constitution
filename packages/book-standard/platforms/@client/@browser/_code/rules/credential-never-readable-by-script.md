---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: bearer-token
with: []
tightens: null
---

No **bearer token** reaches the **tab**'s script, not even in the memory of its **page**. A **bearer token** of a **tab** whose **program** has no server of its own is held only in the memory of its **page** and never stored. Exempt: from the first sentence, a **bearer token** of a **tab** whose **program** has no server of its own.

## Why

A tab's script reads every store the tab gives it, its page's memory included, so a bearer token is safe from that script only on the program's server, and a token any script in the page can read is taken by the first script injected into it and opens the API to whoever runs that script; where the program has no server, the page's memory is the narrowest place left, and a stored token outlives the page for every later script to take — least privilege.

## Examples

```text title="Avoid"
POST /api/sign-in

HTTP/2 200
Content-Type: application/json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{"accessToken": "<the signed token>"}
```

```text title="Prefer"
POST /api/sign-in

HTTP/2 204
Set-Cookie: __Host-session=7f3a9c1e0b; Secure; HttpOnly; SameSite=Lax; Path=/
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
