---
level: must
fact-type: call-carries-value
about:
  role: call
  concept: webhook
with: []
tightens: null
---

Every **webhook** the **program** sends follows Standard **Webhooks**. Its delivery **identifier** is in `webhook-id`, the **time** it was sent in `webhook-timestamp` as whole seconds since the epoch, and its signature over `<id>.<timestamp>.<body>` in `webhook-signature`, written `v1,` and the base64 of an HMAC-SHA256 or `v1a,` and the base64 of an Ed25519 signature. It is signed with a **secret** or a signing key of its **receiving endpoint**'s own. While that **secret** or key rotates, it is signed with the old and the new one, both listed in `webhook-signature`, separated by a space. Exempt: a **webhook** to an **address** its **receiver** issued and verifies nothing by, such as a Slack incoming **webhook**'s.

## Why

A receiver cannot verify an unsigned webhook, refuse a replay or drop a repeat; a shared secret lets receivers forge to each other, and one signed only with the new secret during a rotation fails at every receiver still on the old — Standard Webhooks.

## Examples

```text title="Avoid"
POST /hooks/orders HTTP/1.1
Host: shop.example.net
Content-Type: application/json
X-Event-Id: 8812
X-Signature: 5d41402abc4b2a76b9719d911017c592

{"type":"order.paid","orderId":"ord-7"}
```

```text title="Prefer"
POST /hooks/orders HTTP/1.1
Host: shop.example.net
Content-Type: application/json
webhook-id: msg_2KWPBgLlAfxdpx2AI54pPJ85f4W
webhook-timestamp: 1762617600
webhook-signature: v1,K5oZfzN95Z9UVu1EsfQmfVNQhnkZ2pj9o9NDN/H/pI4=

{"type":"order.paid","orderId":"ord-7"}
```
