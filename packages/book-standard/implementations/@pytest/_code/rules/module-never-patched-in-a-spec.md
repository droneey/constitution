---
level: must
fact-type: code-receives-dependency
about: {role: code, concept: spec}
with: []
tightens: effect-faked-never-mocked
---

No **spec** patches a **module** of the **program**. It uses no `unittest.mock`, and `monkeypatch` changes only what the **sandbox** and the environment hold.

## Why

An object put in a module's place by `unittest.mock` or `monkeypatch` replaces the code the spec claims to test and breaks when the module moves; the environment has no contract to fake, so `monkeypatch` stays for it.

## Examples

```py title="Avoid"
def test_should_email_the_receipt_when_the_order_is_paid() -> None:
    # Arrange
    with patch("shop.orders.infrastructure.smtp.mailer.send") as send:
        pay_order = make_pay_order(orders=OrderRepositoryFake([create_placed_order()]))
        # Act
        pay_order(PayOrderInput(order_id=ORDER_ID))

    # Assert
    assert send.call_count == 1
```

```py title="Prefer"
def test_should_email_the_receipt_when_the_order_is_paid() -> None:
    # Arrange
    mailer = MailerFake()
    pay_order = make_pay_order(orders=OrderRepositoryFake([create_placed_order()]), mailer=mailer)
    # Act
    pay_order(PayOrderInput(order_id=ORDER_ID))

    # Assert
    assert mailer.outbox == [create_receipt()]
```
