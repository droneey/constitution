---
level: should
fact-type: code-lies-in-code
about: {role: whole, concept: port}
with: []
tightens: null
---

In a **typed file**, every **port** is an `interface`, or a **type** of **functions**, holding no **implementation**.

## Why

A port that holds an implementation, or a base class its adapter extends, ties the adapter to the inner layer's code, so neither the adapter nor a fake can change without touching the code that depends on the port — the dependency inversion principle.

## Examples

```ts title="Avoid"
// src/features/invoices/application/contracts/mailer.port.ts
export abstract class MailerPort {
  abstract send(mail: Mail, context: Context): Promise<void>;

  async sendAll(mails: readonly Mail[], context: Context): Promise<void> {
    for (const mail of mails) {
      await this.send(mail, context);
    }
  }
}
```

```ts title="Prefer"
// src/features/invoices/application/contracts/mailer.port.ts
export interface MailerPort {
  send(mail: Mail, context: Context): Promise<void>;
}
```
