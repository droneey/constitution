---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: lib
with: []
tightens: null
---

Every **lib** stands apart from the **program**:
its **production code** imports no **production code** outside `${parameter.libs}/`.

## Why

A lib could be published tomorrow, and one import of the program ties it to this program for good.

## Examples

```pseudo title="Avoid"
# libs/retries/retry.utils
import PaymentDeclinedError from "kernel"

function retry(action, times)
  try
    return action()
  catch error
    let isPermanent = error is PaymentDeclinedError

    if times is 1 or isPermanent
      throw error

    return retry(action, times - 1)
```

```pseudo title="Prefer"
# libs/retries/retry.utils
function retry(action, { times, checkIsPermanent, backoff })
  try
    return action()
  catch error
    if times is 1 or checkIsPermanent(error)
      throw error

    wait(backoff.next())

    return retry(action, { times: times - 1, checkIsPermanent, backoff })
```
