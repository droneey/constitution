---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: push-payload}
with: []
tightens: secret-kept-out-of-output
---

No **push notification's payload** carries a **secret** in clear. The **app** fetches the **secret**, or decrypts it, on the device.

## Why

A push passes through the platform's push service and may show on a locked screen, so a secret it carries in clear reaches people and systems its user never chose.

## Examples

```json title="Avoid"
{
  "aps": {
    "alert": { "title": "Sign-in code", "body": "Your code is 482913" }
  }
}
```

```json title="Prefer"
{
  "aps": {
    "alert": { "title-loc-key": "SIGN_IN_CODE_READY" },
    "mutable-content": 1
  },
  "codeRequestId": "req_7c41"
}
```
