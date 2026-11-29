---
level: must
fact-type: process-receives-value
about: {role: process, concept: process}
with: []
tightens: child-process-variables-built-for-it
---

Every **process** the **program** starts is passed `env=`, a **mapping** of **environment variables** built for it, whatever starts it, such as `subprocess` or `asyncio.create_subprocess_exec`, and that `env` is never left `None` and never `os.environ` itself or a **mapping** taken whole from it. Exempt: a **process** started by a script whose one job is to run other **programs**, passing on what its caller built for them.

## Why

Every one of these calls hands the child all of the program's environment variables when `env` is left out or `None`, a secret among them.

## Examples

```py title="Avoid"
def render_invoice_pdf(html: Path, pdf: Path) -> None:
    subprocess.run(["/usr/bin/wkhtmltopdf", str(html), str(pdf)], check=True)
```

```py title="Prefer"
def render_invoice_pdf(html: Path, pdf: Path) -> None:
    subprocess.run(
        ["/usr/bin/wkhtmltopdf", str(html), str(pdf)],
        env={"LC_ALL": "C.UTF-8"},
        check=True,
    )
```
