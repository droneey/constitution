---
level: must
fact-type: attempt-waits-for-duration
about: {role: attempt, concept: retry}
with: []
tightens: retry-waits-by-backoff-or-the-asked-delay
---

Every **query client** that makes **retries** sets a `retryDelay` that spreads Query's exponential backoff at random.

## Why

Query's default delay doubles from one second up to thirty with no random spread (TanStack Query, retries guide), so the clients a failure hit retry all together and keep the server down.

## Examples

```ts title="Avoid"
retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000),
```

```ts title="Prefer"
retryDelay: (attempt) => Math.random() * Math.min(baseDelayMs * 2 ** attempt, maxDelayMs),
```
