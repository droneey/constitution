---
level: must
fact-type: occurrence-takes-factor
about:
  role: occurrence
  concept: sign-in
with: []
tightens: null
---

Every **sign-in** takes more than a **password**: a passkey, or a **password** and a second **factor**. A **sign-in** through an **outside provider** takes them by the **factors** the provider's **assertion** names, or by one the **program** asks itself where it names none.

## Why

A password alone falls to the reuse and the phishing that take most accounts — the project's tightening of NIST SP 800-63B-4, which allows a password alone at AAL1 and asks a second factor from AAL2 up.

## Examples

```text title="Avoid"
sign in
  1  email and password
  -> signed in
```

```text title="Prefer"
sign in
  1  passkey
  -> signed in

sign in without a passkey
  1  email and password
  2  code from the authenticator app
  -> signed in
```
