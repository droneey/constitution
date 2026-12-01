---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: personal-data
with:
- people
tightens: personal-data-reaches-only-a-listed-recipient
---

No **push notification's payload** carries **personal data** or a **secret** in clear. The **app** fetches either, or decrypts it, on the device.

## Why

A push passes through the platform's push service and may show on a locked screen, so personal data it carries in clear reaches a service the person never chose and whoever looks at the screen.

## Examples

```json title="Avoid"
{
  "message": {
    "token": "fcm-device-token",
    "notification": {
      "title": "Lab result for Anna Kowalska",
      "body": "HbA1c: 7.2%"
    }
  }
}
```

```json title="Prefer"
{
  "message": {
    "token": "fcm-device-token",
    "data": { "labResultId": "lab_81f2" },
    "android": {
      "notification": { "title_loc_key": "lab_result_ready" }
    }
  }
}
```
