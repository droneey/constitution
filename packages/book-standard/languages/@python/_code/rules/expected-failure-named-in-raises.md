---
level: should
fact-type: code-declares-failure
about: {role: failure, concept: expected-failure}
with: []
tightens: expected-failure-documented-where-no-signature-names-it
---

Every **expected failure** is named in the `Raises:` **section** of its **function**'s **docstring**, by an entry that gives the **failure**'s **type** and then the condition it arises in.

## Why

Python has no checked exceptions, so no annotation names a failure, and one named anywhere but `Raises:` is missed by `help()`, the editor and the documentation generators that read that section as the failures, and by the caller who relies on them.

## Examples

```py title="Avoid"
def ship_order(order: PaidOrder, carrier: Carrier) -> ShippedOrder:
    """Hand a paid order to its carrier.

    Fails with AddressRejectedError if the carrier does not serve the address.
    """
    if not carrier.serves(order.address):
        raise AddressRejectedError(order.id)
    return ShippedOrder(id=order.id, carrier=carrier.code)
```

```py title="Prefer"
def ship_order(order: PaidOrder, carrier: Carrier) -> ShippedOrder:
    """Hand a paid order to its carrier.

    Raises:
        AddressRejectedError: The carrier does not serve the order's address.
    """
    if not carrier.serves(order.address):
        raise AddressRejectedError(order.id)
    return ShippedOrder(id=order.id, carrier=carrier.code)
```
