---
level: must
fact-type: value-holds-value
about: {role: whole, concept: answer}
with: []
tightens: null
---

Every **answer** names in `Vary` every **request** header it depends on. Among them are `Origin` wherever `Access-Control-Allow-Origin` is not `*`, and `Accept-Language` and `Accept` wherever they choose the **message body**.

## Why

A cache otherwise serves the answer made for one origin, language or type to a request for another.

## Examples

```text title="Avoid"
GET /catalogue
Accept-Language: uk

HTTP/1.1 200 OK
Content-Language: uk
Cache-Control: public, max-age=300
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
GET /catalogue
Accept-Language: uk

HTTP/1.1 200 OK
Content-Language: uk
Cache-Control: public, max-age=300
Vary: Accept-Language
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
