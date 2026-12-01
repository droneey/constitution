---
level: must
fact-type: process-receives-value
about:
  role: process
  concept: process
with: []
tightens: null
---

Every **process** is started with its arguments as a list. It is never started with `shell=True` or by any **function** that takes the command as one **string**, such as `os.system`, `os.popen` and `asyncio.create_subprocess_shell`.

## Why

Each item of a list reaches the program as one argument, while a shell parses the string and runs whatever a value smuggles into it.

## Examples

```py title="Avoid"
def archive_invoices(folder: Path, archive: Path) -> None:
    subprocess.run(
        f"/usr/bin/tar -czf {archive} {folder}",
        shell=True,
        env={"LC_ALL": "C.UTF-8"},
        check=True,
    )
```

```py title="Prefer"
def archive_invoices(folder: Path, archive: Path) -> None:
    subprocess.run(
        ["/usr/bin/tar", "-czf", str(archive), str(folder)],
        env={"LC_ALL": "C.UTF-8"},
        check=True,
    )
```
