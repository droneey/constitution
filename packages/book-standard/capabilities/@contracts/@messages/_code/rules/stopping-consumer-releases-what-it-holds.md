---
level: must
fact-type: code-releases-resource
about: {role: releaser, concept: message-consumer}
with: []
tightens: null
---

Every stopping **message consumer** settles each **message** it holds before it exits, those it prefetched included.

## Why

A message taken and then dropped by a stopping message consumer waits out its lease before any other copy may handle it.

## Examples

```pseudo title="Avoid"
on stop
  call subscription.close()
```

```pseudo title="Prefer"
on stop
  call subscription.pause()
  call subscription.waitUntilSettled(within: 20 seconds)

  for message in subscription.prefetched()
    call message.release()

  call subscription.close()
```
