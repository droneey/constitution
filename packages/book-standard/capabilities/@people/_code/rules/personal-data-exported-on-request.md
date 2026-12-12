---
level: must
fact-type: occurrence-has-measure
about:
  role: occurrence
  concept: rights-request
with: []
tightens: null
---

Every **request about a person's data** to have it exported is carried out in full,
within the time the law that binds the **product** sets.
The export holds all of the person's data, in a **format** a machine reads.

## Why

Data missed by the export is data the person cannot check.

## Examples

```pseudo title="Avoid"
# composition/data-rights/application/use-cases/queries/export-personal-data.use-case
function createExportPersonalData({ getProfile })
  return function(input, context)
    return renderPdf(await getProfile({ personId: input.personId }, context))  # orders and addresses left out
```

```pseudo title="Prefer"
# composition/data-rights/application/use-cases/queries/export-personal-data.use-case
function createExportPersonalData({ getProfile, listOrders, listAddresses, listConsentChoices })
  return function(input, context)
    let query = { personId: input.personId }

    return toJson({
      profile: await getProfile(query, context),
      orders: await listOrders(query, context),
      addresses: await listAddresses(query, context),
      consentChoices: await listConsentChoices(query, context)
    })
```
