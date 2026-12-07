---
level: must
fact-type: attempt-waits-for-duration
about:
  role: attempt
  concept: retry
with: []
tightens: null
---

Every **failure** is retried only by a **safe retry** within a limit. Only a **transient failure** is retried, whatever retries it, never every **failure** by a **library**'s default. It waits by jittered exponential backoff or for the delay the other side asks. It is retried at one level: by the **code** nearest the **call** or, where something else runs the **work** again within its own limit, such as a broker or a scheduler, by that **run** alone, and no level above retries a **failure** whose **retries** are used up. A **transient failure** reaches the level above only once the level that retries it has no **retry** or no **safe retry** left.

## Why

A retry of a failure that will not change delays the error its caller needs to see, a retry of an operation that is not idempotent repeats its effect, one with no limit never hands its failure back, retries that fire at once or all together turn one failure into a crowd, and retries stacked at several levels multiply each other's attempts, keeping a struggling system down — exponential backoff with jitter.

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
