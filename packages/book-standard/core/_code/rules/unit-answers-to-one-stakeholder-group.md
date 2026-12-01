---
level: should
fact-type: artefact-has-concern
about:
  role: artefact
  concept: unit
with: []
tightens: null
---

Every **class** or **module** answers to one **stakeholder group**.

## Why

A unit that serves two stakeholder groups changes for both, and a change for one breaks the other — the single-responsibility principle.

## Examples

```pseudo title="Avoid"
# employees/employee
class Employee  # changed by finance, operations and the database team
  function computeMonthlyPay()
  function reportHours()
  function save()
```

```pseudo title="Prefer"
# payroll/pay-calculator
function computeMonthlyPay(employee)

# timesheets/report-hours
function reportHours(employee)

# employees/employee-store
function saveEmployee(employee)
```
