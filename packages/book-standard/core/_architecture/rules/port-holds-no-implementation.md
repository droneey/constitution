---
level: should
fact-type: code-lies-in-code
about:
  role: whole
  concept: port
with: []
tightens: null
---

Every **port** holds no **implementation**, and no **adapter** extends it.

## Why

A port that holds an implementation, or a base class its adapter extends,
ties the adapter to the inner layer's code,
so neither the adapter nor a fake can change without touching the code that depends on the port —
the dependency inversion principle.

## Examples

```pseudo title="Avoid"
# invoices/application/contracts/mailer.port
abstract class MailerPort
  abstract function send(mail, context)

  function sendAll(mails, context)
    for each mail in mails
      call this.send(mail, context)
```

```pseudo title="Prefer"
# invoices/application/contracts/mailer.port
type MailerPort = {
  send: function(mail: Mail, context: Context)
}
```
