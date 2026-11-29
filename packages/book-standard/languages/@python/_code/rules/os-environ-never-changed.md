---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: state}
with: []
tightens: state-never-global-and-mutable
---

No **code** changes the **state** the **process**'s **environment variables** hold: it assigns to no key of `os.environ` or `os.environb` and calls no `os.putenv` or `os.unsetenv`. Exempt: a **spec**'s setup made anew for each **case** by the **test runner**'s setup **functions** or **fixtures**.

## Why

The environment variables are one mapping shared by every module of the process and by every child it starts, so a change made by one caller reaches all the others in an order no signature shows.

## Examples

```py title="Avoid"
def connect_invoice_bucket(region: str) -> S3Client:
    os.environ["AWS_DEFAULT_REGION"] = region

    return boto3.client("s3")
```

```py title="Prefer"
def connect_invoice_bucket(region: str) -> S3Client:
    return boto3.client("s3", region_name=region)
```
