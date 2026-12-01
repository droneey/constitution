---
level: must
fact-type: person-approves-occurrence
about:
  role: occurrence
  concept: model-run
with: []
tightens: null
---

Wherever a **model run** reads **outside input** and can reach **private data**, every send it makes waits for its **person**'s approval. A send is a **request** to an **address** the **language model** chooses, a message or a shared file. Exempt: an **unattended run**'s send to an **address** its **run grant** names.

## Why

Text others wrote, private data and a way out together let whoever wrote the text take the data — the lethal trifecta.

## Examples

```pseudo title="Avoid"
let sendEmail = modelTool("send_email", function(args, run)
  return mailer.send(args.to, args.body, run.person))

let inboxRun = startRun({
  task: "answer customer emails",
  reads: [customerEmails, customerAccounts],
  tools: [sendEmail],
})
```

```pseudo title="Prefer"
let sendEmail = modelTool("send_email", function(args, run)
  let approval = run.person.approve({ tool: "send_email", to: args.to, body: args.body })
  if not approval.granted then
    return toolRefused("the person declined the email")

  return mailer.send(args.to, args.body, run.person))

let inboxRun = startRun({
  task: "answer customer emails",
  reads: [customerEmails, customerAccounts],
  tools: [sendEmail],
})
```
