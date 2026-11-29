---
level: must
fact-type: value-holds-value
about: {role: whole, concept: problem-document}
with: []
tightens: refused-input-answer-names-each-field-by-path
---

Every **problem document** of a **request** whose **message body** is a refused **JSON payload** names each field it refused by that field's JSON Pointer.

## Why

A path written in a notation of the API's own is read differently by every client, so the caller cannot point its user at the field to fix — RFC 6901.

## Examples

```text title="Avoid"
{
  "type": "https://api.shop.example.com/problems/request.invalid-input",
  "status": 422,
  "instance": "urn:occurrence:occ_5e09a1b3d8",
  "errors": [
    { "field": "lines[2].quantity", "detail": "must be at least 1" }
  ]
}
```

```text title="Prefer"
{
  "type": "https://api.shop.example.com/problems/request.invalid-input",
  "status": 422,
  "instance": "urn:occurrence:occ_5e09a1b3d8",
  "errors": [
    { "pointer": "#/lines/2/quantity", "detail": "must be at least 1" }
  ]
}
```
