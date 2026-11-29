---
level: must
fact-type: occurrence-has-measure
about: {role: occurrence, concept: api-request}
with: []
tightens: null
---

Every caller's **API requests** are limited by rate, per caller, and an **API request** over the limit is refused as rate-limited.

## Why

One caller, a runaway script or an attacker, otherwise takes the capacity every other caller needs.

## Examples

```pseudo title="Avoid"
let requestRate = 10000 per minute

function admit(request, context)
  if not rateLimiter.take("all-callers", requestRate) then
    throw new RateLimitedError(rateLimiter.retryAfter("all-callers"))
```

```pseudo title="Prefer"
let callerRate = 100 per minute

function admit(request, context)
  let caller = context.actor.clientId

  if not rateLimiter.take(caller, callerRate) then
    throw new RateLimitedError(rateLimiter.retryAfter(caller))
```
