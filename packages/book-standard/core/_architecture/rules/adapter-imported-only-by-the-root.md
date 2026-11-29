---
level: must
fact-type: artefact-imports-artefact
about: {role: imported, concept: adapter}
with: []
tightens: null
---

Every **adapter** is imported only by the **composition root** through its **adapter module**'s **surface**, by a **spec**, or by the **surface** through which a **package** offers it to its consumers.

## Why

An adapter imported past its port binds its caller to the vendor the port hides, and a spec can replace it only by patching the import.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/confirm-order.use-case
import SmtpMailerAdapter from "infrastructure/smtp"

function createConfirmOrder({ orderRepository })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)
    let mailer = new SmtpMailerAdapter(smtpClient)
    mailer.send(order.customerEmail, context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/confirm-order.use-case
function createConfirmOrder({ orderRepository, mailer })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)
    mailer.send(order.customerEmail, context)

# root/orders
import SmtpMailerAdapter from "infrastructure/smtp"

let mailer = new SmtpMailerAdapter(smtpClient)
let confirmOrder = createConfirmOrder({ orderRepository, mailer })
```
