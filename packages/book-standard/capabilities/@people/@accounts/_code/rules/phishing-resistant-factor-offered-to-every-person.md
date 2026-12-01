---
level: must
fact-type: participant-holds-capability
about:
  role: participant
  concept: person
with: []
tightens: null
---

Every **person** can choose a **phishing-resistant factor** to sign in with.

## Why

A code or a push approval is handed to a fake page as readily as a password, so a person offered no phishing-resistant factor stays open to phishing whatever else they add — NIST SP 800-63B-4.

## Examples

```text title="Avoid"
Sign-in and security
  Password             Change
  Codes by text        On
  Authenticator app    Set up
```

```text title="Prefer"
Sign-in and security
  Password             Change
  Codes by text        On
  Authenticator app    Set up
  Passkey              Add
  Security key         Add
```
