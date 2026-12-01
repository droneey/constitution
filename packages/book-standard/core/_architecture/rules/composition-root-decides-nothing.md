---
level: must
fact-type: code-makes-decision
about:
  role: code
  concept: composition-root
with: []
tightens: null
---

The **composition root** makes no **decision** but the choice between **implementations**. It takes the **configuration** only to hand it on or to make that choice, and makes that choice by data, a table keyed by a configured **value** or an entry for each **configuration**, never by a **branch**. Every **parse** of the **configuration** lives in the **unit** that reads it.

## Why

The root is left out of coverage and mutation, where only the boot spec sees the program start, so a decision made there, or a parse of the configuration made anywhere apart from the unit that reads it, is one no case proves — Humble Object and Seemann's Pure DI.

## Examples

```pseudo title="Avoid"
# root/orders
let retries = parseInteger(config.retries)

if retries > 3 then
  retries = 3

let cancelOrder = createCancelOrder({ orderRepository, retries })
```

```pseudo title="Avoid"
# root/notifications
function createMailer(config, smtpClient)
  if config.mailTransport is Smtp then
    return createSmtpMailer(smtpClient)

  return createConsoleMailer(output)
```

```pseudo title="Prefer"
# root/orders
let cancelOrder = createCancelOrder({ orderRepository, retrySettings: config.retries })
```

```pseudo title="Prefer"
# root/notifications
let mailersByTransport = {
  Smtp: createSmtpMailer,
  Console: createConsoleMailer
}

let mailer = mailersByTransport[config.mailTransport]({ smtpClient, output })
```
