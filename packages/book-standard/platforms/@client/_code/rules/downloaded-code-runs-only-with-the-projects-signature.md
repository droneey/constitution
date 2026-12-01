---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: code
with: []
tightens: null
---

Every piece of **code** the project sends an installed **device program** runs only once the device checks the project's signature on it. The signature is made over the **code**'s **digest** with a key the project holds, and such **code** includes an update of its scripts sent over the air and a **plugin** or an extension the project publishes. Exempt: the **code** of a **page** a browser runs, which has no install and whose **code** its **origin** serves at each load, and **code** its **user** chooses to install from another party.

## Why

An update channel that serves unsigned code lets whoever reaches it run their code in every installed copy, and a digest fetched beside the code is replaced with it.

## Examples

```json title="Avoid"
{
  "expo": {
    "updates": {
      "url": "https://u.expo.dev/6f1d0c2e-shop"
    }
  }
}
```

```json title="Prefer"
{
  "expo": {
    "updates": {
      "url": "https://u.expo.dev/6f1d0c2e-shop",
      "codeSigningCertificate": "./certs/certificate.pem",
      "codeSigningMetadata": {
        "keyid": "main",
        "alg": "rsa-v1_5-sha256"
      }
    }
  }
}
```
