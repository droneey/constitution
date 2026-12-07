---
level: should
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: program
with: []
tightens: null
---

Every **program**'s stop is proven by a **spec**. The **spec** starts the **program**, gives it **work**, tells it to stop while the **work** runs, and checks that the **work** finishes or is cancelled, that the **program** takes no new **work** once nothing routes **work** to it, and that the stop ends within its bound.

## Why

The stop runs at every deployment and nowhere else, so a fault in it drops work at each release where no one is looking.

## Examples

```pseudo title="Avoid"
test "should stop when told to"
  # Arrange
  let program = startProgram(createOutsideFakes())

  # Act
  call program.stop()

  # Assert
  assert program.isListening is false
```

```pseudo title="Prefer"
test "should finish the work in flight and take no new work when told to stop"
  # Arrange
  let reports = createHeldReportsFake()
  let program = startProgram(createOutsideFakes({ reports }))
  let inFlight = program.request("/reports/monthly")
  wait reports.requested

  # Act
  let stopped = program.stop()
  call reports.release()

  # Assert
  assert wait inFlight is Answered(200)
  assert wait stopped is StoppedWithin(STOP_BOUND)
```
