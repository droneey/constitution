---
level: must
fact-type: occurrence-precedes-occurrence
about: {role: later, concept: work}
with: []
tightens: null
---

Every missing or malformed **setting its host hands** the **program** fails the start of the **work** that needs it, before that **work** begins. A **setting its host hands** the **program** is missing when the **work** needs it, its **host** hands it none and its **declaration** gives it no default. Such **work** is the **program**, a **subcommand** or the part that reads the **setting its host hands** the **program**.

## Why

A setting checked where it is first used fails in the middle of a request, long after the deployment that broke it — fail fast.

## Examples

```pseudo title="Avoid"
# infrastructure/smtp/smtp-mailer.adapter
function createSmtpMailer({ smtpHost: Text })
  return {
    send: function(invoice, context)
      let client = new SmtpClient(parseHost(smtpHost))  # a malformed host fails the first send
      return client.send(renderInvoice(invoice), { signal: context.signal })
  }
```

```pseudo title="Prefer"
# infrastructure/config
let Config = {
  databaseUrl: Url,
  smtpHost: Host,
}

# root/run
function run(env)
  let config = parseConfig(env)
  let mailer = createSmtpMailer({ smtpHost: config.smtpHost })
```
