---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: address
with: []
tightens: null
---

Every **address** or **origin** in **outside input** is followed or trusted only
where the **program**'s own allowlist holds it.
The **program** follows an **address** when it sends its **user** there, as to a redirect's target,
and trusts an **origin** when it decides by it whom it believes or what it allows,
as by a message's **origin** or a **request**'s.

## Why

Whoever chooses the address chooses where the program sends its user and whom it believes,
as an open redirect after a sign-in or a message accepted from any sender does.

## Examples

```pseudo title="Avoid"
# next = "https://evil.example"
return redirect(request.query.next)
```

```pseudo title="Prefer"
let next = request.query.next

if allowedReturnPaths.has(next)
  return redirect(next)

return redirect("/orders")
```
