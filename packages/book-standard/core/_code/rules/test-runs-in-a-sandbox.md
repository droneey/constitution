---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: spec}
with: []
tightens: null
---

Every **spec**, its setup and teardown included, and every **doctest** reaches nothing outside its **sandbox**. Exempt: the **snapshots** and **golden files** that a **run** told to update them writes.

## Why

A test that reaches the world is slow, flaky and can do real harm (a write to a real store, a call that spends a vendor's quota) and answers differently from one run to the next.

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
