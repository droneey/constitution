---
level: should
fact-type: code-receives-dependency
about: {role: code, concept: spec}
with: []
tightens: null
---

Every **spec** replaces an **effect** only by the **fake** of its **contract**, never by mocking, patching or spying on a **module**. Exempt: a transport that serves captured responses beneath the **code** over an **outside system** whose **engine** the **sandbox** cannot run, and a **fake** of the **platform**'s own API beneath an **implementation** over a device or a system service, such as a camera, a keystore or an app store's billing.

## Why

A mocked module replaces the code the spec claims to test and breaks when the module moves, and an engine the sandbox can run proves the code over it better than any capture of its answers.

## Examples

```pseudo title="Avoid"
test "should email the receipt"
  # Arrange
  let orderRepository = new OrderRepositoryFake([createOrder()])

  mockModule("../infrastructure/smtp")

  let payOrder = createPayOrder({ orderRepository })
  let context = createContext()

  # Act
  payOrder({ orderId: createOrder().id }, context)
  # Assert
  assert smtp.send.calls
    is [createReceipt()]
```

```pseudo title="Prefer"
test "should email the receipt"
  # Arrange
  let orderRepository = new OrderRepositoryFake([createOrder()])
  let mailer = new MailerFake()
  let payOrder = createPayOrder({ orderRepository, mailer })
  let context = createContext()

  # Act
  payOrder({ orderId: createOrder().id }, context)
  # Assert
  assert mailer.outbox
    is [createReceipt()]
```
