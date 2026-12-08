---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reached
  concept: dev-container
with: []
tightens: null
---

An **agent** that works in a **dev container** over SSH reaches it through the container engine, which starts an SSH server for that one session, never through an SSH server that listens on a port.

## Why

A server that listens is a sign-in open to every process and host that reaches its port, to the machine's whole network when the container shares it, and two containers that listen on one port collide; through the engine, only an account that already runs commands in the container reaches it.

## Examples

```json title="Avoid"
{
  "features": {
    "ghcr.io/devcontainers/features/sshd:1.1.0": {}
  }
}
```

```text title="Prefer"
~/.ssh/config
  Host shop
    User vscode
    ProxyCommand docker exec -i -u root shop-dev /usr/sbin/sshd -i
```
