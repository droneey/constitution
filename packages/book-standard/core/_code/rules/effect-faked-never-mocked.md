---
level: should
fact-type: code-receives-dependency
about:
  role: code
  concept: spec
with: []
tightens: null
---

Every **spec** replaces an **effect** only by the **fake** of its **contract**, never by mocking, patching or spying on a **module**. Each **faked contract** has one **fake**, shared by every **spec** that needs it. That **fake**, a **fake** of a **platform**'s own API and every real **implementation** whose **engine** runs in the **sandbox** pass the suite of that **contract**. While its **engine** can run in the **sandbox**, every **implementation** over an **outside system** is proven against that **engine**, every **failure** it maps included. Exempt: from the first sentence, a transport that serves captured responses beneath the **code** over an **outside system** whose **engine** the **sandbox** cannot run, and a **fake** of the **platform**'s own API beneath an **implementation** over a device or a system service, such as a camera, a keystore or an app store's billing.

## Why

A mocked module replaces the code the spec claims to test, a fake per spec or one no suite holds drifts from the real implementation, and an implementation never run on its engine ships its mismatches, failure mappings among them — contract testing.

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
