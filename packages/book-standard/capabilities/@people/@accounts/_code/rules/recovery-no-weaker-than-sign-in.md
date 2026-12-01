---
level: must
fact-type: occurrence-takes-factor
about:
  role: occurrence
  concept: account-recovery
with: []
tightens: null
---

Every **account recovery** is no weaker than **sign-in**, proving as many **factors** as **sign-in** takes. Each is no weaker than the **factor** it stands for, a phishing-resistant one for a **privileged account**, and a recovery code or **link** sent to an address the **account** holds counts as one of them.

## Why

A recovery weaker than sign-in is the way in every attacker takes.

## Examples

```text title="Avoid"
sign in   password + authenticator app

recover
  1  link sent to the email
  2  new password
  -> signed in
```

```text title="Prefer"
sign in   password + authenticator app

recover
  1  link sent to the email
  2  code from the authenticator app
  3  new password
  -> signed in
```
