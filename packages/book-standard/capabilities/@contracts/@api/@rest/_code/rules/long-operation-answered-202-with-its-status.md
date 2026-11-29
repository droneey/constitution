---
level: should
fact-type: function-returns-value
about: {role: function, concept: long-operation}
with: []
tightens: long-operation-answered-with-a-handle
---

Every **long operation** of a **REST API** answers `202` with the `Location` of a **status resource**.

## Why

A long operation answered in a shape of its own leaves every client and proxy to learn where its outcome waits.

## Examples

```text title="Avoid"
PUT /v1/order-exports/exp_4kq9 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{ "jobId": "job_311", "poll": "/v1/jobs?id=job_311" }
```

```text title="Prefer"
PUT /v1/order-exports/exp_4kq9 HTTP/1.1

HTTP/1.1 202 Accepted
Location: /v1/order-exports/exp_4kq9
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

GET /v1/order-exports/exp_4kq9 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: private, no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{ "state": "succeeded", "result": { "fileUrl": "/v1/files/exp_4kq9.csv" } }
```
