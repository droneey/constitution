---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: status-resource}
with: []
tightens: null
---

Every **status resource** shows the state of its **long operation**, running, succeeded or failed, then its result or its **problem document**.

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
