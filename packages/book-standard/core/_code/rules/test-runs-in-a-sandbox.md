---
level: must
fact-type: code-reaches-outside-system
about:
  role: code
  concept: spec
with: []
tightens: null
---

Every **spec** and every **doctest** is hermetic:
it reaches nothing outside its **sandbox** and passes alone and in any order.
So do its setup and teardown, and it waits for a condition or a **fake** clock,
never a **fixed delay**, nor a sign that guesses readiness, such as a quiet **network**,
in place of the condition it checks.
No **state** survives from one **case** or one **file** of **specs** to the next.
Once for all **unit specs**, the **test runner** refuses every use of the **network** a
**unit spec** makes, such as a connection, a datagram or a name lookup, by replacing each **call**
that makes one with one that fails or by running the **specs** where no **network** is reachable.
Every **case** of a **unit spec** stays in its **process**'s memory, with no **output**,
no real clock and no file read, and one that needs more belongs in an **integration spec**.
No **flaky case** is retried or hidden by a rerun; it is fixed in the next **change**,
or deleted with a record of the race it found.
Exempt: from the first sentence,
the **snapshots** and **golden files** that a **run** told to update them writes; from the fifth,
the **golden files** and **snapshots** a **case** reads.

## Why

A test that reaches the world, leans on another or sleeps is slow,
flaky and answers differently from one run to the next,
a refusal each spec must remember is the one a new spec forgets,
and a flaky case retried hides the race it found and teaches everyone to rerun instead of reading —
hermetic tests.

## Examples

```pseudo title="Avoid"
test "should store the invoice PDF"
  # Arrange
  let folder = "/Users/ann/invoices"
  let store = new PdfStoreAdapter(folder)
  # Act
  store.save(createInvoice({ id: "inv-7" }))
  # Assert
  assert listFiles(folder)
    is ["inv-7.pdf"]
```

```pseudo title="Prefer"
test "should store the invoice PDF"
  # Arrange
  let folder = createTempFolder()
  let store = new PdfStoreAdapter(folder)
  # Act
  store.save(createInvoice({ id: "inv-7" }))
  # Assert
  assert listFiles(folder)
    is ["inv-7.pdf"]
```
