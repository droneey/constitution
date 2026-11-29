---
level: must
fact-type: artefact-imports-artefact
about: {role: imported, concept: test-entry}
with: []
tightens: null
---

No **production code** imports a **test entry**.

## Why

A fake or a fixture in production code ships test behaviour to users, while one offered through a published entry of its own reaches only the tests that import it.

## Examples

```pseudo title="Avoid"
# src/root/payments
import PaymentFake from "../testing"
```

```pseudo title="Prefer"
# a consumer's __tests__/check-out.use-case.test
import PaymentFake from "payments/testing"
```
