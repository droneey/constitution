---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: credentialed-request
with: []
tightens: null
---

Every **credentialed request**
that changes **state** is refused from an **origin** the **program** does not trust.
It is refused when its `Origin` names an **origin** that is neither the **program**'s own
nor on its allowlist or, where it carries no `Origin`,
when its `Sec-Fetch-Site` is neither `same-origin` nor `none`.
Exempt: a **request** with neither header, which no browser sends.

## Why

A browser attaches its cookies to a request any page sends,
and `SameSite` still lets a sibling host of the same site through,
so without this check a page the user visits changes their data in their name — defence in depth.

## Examples

```pseudo title="Avoid"
function guardOrigin(request)
  if request.method in ["POST", "PUT", "PATCH", "DELETE"]
      and request.headers["Origin"] is not <absent>
      and request.headers["Origin"] != config.ownOrigin then
    return forbidden()
```

```pseudo title="Prefer"
function guardOrigin(request)
  if request.method in ["GET", "HEAD", "OPTIONS"] then
    return

  let origin = request.headers["Origin"]
  let site = request.headers["Sec-Fetch-Site"]

  if origin is not <absent> then
    if origin != config.ownOrigin and not allowedOrigins.has(origin) then
      return forbidden()
  else if site is not <absent> and site not in ["same-origin", "none"] then
    return forbidden()
```
