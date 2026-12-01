---
level: must
fact-type: artefact-copies-artefact
about:
  role: original
  concept: business-rule
with: []
tightens: null
---

Every **rule of the business** that **programs** in several **languages** need has its one home in one **package**. Where two **programs** owning their data apart both need it, that home is the one of them whose data it decides, and the other **asks** it. Otherwise that home is the service they call or, for a **rule of the business** declared as data, the group's **shared package**, from which each **language**'s check is generated, the service's among them where there is one.

## Why

Business written in each language drifts between them, and the drift is found only when two programs disagree in front of a user, while a check generated from one declaration derives from it and cannot drift; a rule two programs owning their data apart both need has no shared package to live in without tying their releases together, so it keeps its one home beside the data it decides — a single source of truth.

## Examples

```pseudo title="Avoid"
# packages/invoices/typescript/src/compute-due-date
function computeDueDate(issuedOn) = issuedOn + 30 days

# packages/invoices/python/src/compute_due_date
function compute_due_date(issued_on) = issued_on + 14 days
```

```pseudo title="Prefer"
# packages/invoices/shared/invoice.schema
paymentTerm: { days: 30 }

# packages/invoices/typescript/src/compute-due-date
import { paymentTerm } from "generated/invoice"

function computeDueDate(issuedOn) = issuedOn + paymentTerm.days

# packages/invoices/python/src/compute_due_date
from generated.invoice import payment_term

function compute_due_date(issued_on) = issued_on + payment_term.days
```
