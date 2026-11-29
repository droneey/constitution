---
level: must
fact-type: attempt-waits-for-duration
about: {role: attempt, concept: retry}
with: []
tightens: null
---

Every **retry** waits by an exponential backoff with a random spread, or for the delay the other side asks for.

## Why

Retries that fire at once, or all together, turn one failure into a crowd that keeps the other side down — exponential backoff with jitter.

## Examples

```pseudo title="Avoid"
for each attempt in 1..MAX_RATE_ATTEMPTS
  try
    return fetchRates()
  catch error
    if not checkIsTransient(error) then
      throw error

    wait(RETRY_DELAY)  # every client retries at the same moment
```

```pseudo title="Prefer"
for each attempt in 1..MAX_RATE_ATTEMPTS
  try
    return fetchRates()
  catch error
    if not checkIsTransient(error) then
      throw error

    wait(error.retryAfter
      or computeJitteredBackoff(attempt))
```
