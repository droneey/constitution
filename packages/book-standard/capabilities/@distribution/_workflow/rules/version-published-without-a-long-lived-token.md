---
level: must
fact-type: release-published-with-credential
about:
  role: release
  concept: version-of-a-distributed-package
with: []
tightens: null
---

Every **version of a distributed package** is published without a long-lived **token** wherever its **registry** offers another way. That way is the identity the **registry** issues to the one **run** that publishes it or, where it issues none, a **token** scoped to the **package**, short-lived and held only by the publishing **run**. Exempt: a **package**'s first version published by a **person** who proves a second factor before the **registry** can trust a **run**.

## Why

A long-lived publishing token is the credential attackers want most, and once stolen it publishes in the project's name until someone notices, while an identity that lives for one run leaves nothing to steal — least privilege.

## Examples

```text title="Avoid"
publishing run of price-kit
  credential   REGISTRY_TOKEN
  made         2024-03-02
  expires      never
```

```text title="Prefer"
publishing run of price-kit
  credential   identity the registry issues
               to this run, trusted for the
               repository's release workflow
  expires      when the run ends
```
