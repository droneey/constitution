---
level: should
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: command-report
with: []
tightens: null
---

Every **command's report** reaches the **interface** through a **state store**.
The **progress reporter**'s **adapter** writes each report to it under the **identifier**
that addresses the report, and the **screen** or **widget**
that started the **command** reads its own reports from it.

## Why

Reports handed back by a path of their own, such as a callback threaded into the call,
tie the binding unit to one screen,
and reports no state store holds are lost to a screen that renders again or opens anew
while its command runs.

## Examples

```pseudo title="Avoid"
# invoices/presentation/widgets/invoices-export-widget
component InvoicesExportWidget()
  let [progress, setProgress] = state(<absent>)

  return Button(label: "Export invoices", onPress: function()
    onExportInvoices({ onProgress: setProgress }))  # a callback threaded into the call
```

```pseudo title="Prefer"
# infrastructure/progress/progress-reporter.adapter
function report(progress)
  progressStore.set(progress.reportId, progress)

# invoices/presentation/widgets/invoices-export-widget
component InvoicesExportWidget()
  let [reportId] = state(createReportId())
  let progress = useStoreEntry(progressStore, reportId)

  return Stack(
    Button(label: "Export invoices", onPress: function() onExportInvoices({ reportId })),
    ExportProgress({ progress })
  )
```
