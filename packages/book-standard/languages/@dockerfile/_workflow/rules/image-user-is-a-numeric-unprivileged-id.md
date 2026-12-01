---
level: must
fact-type: program-holds-capability
about:
  role: program
  concept: program
with: []
tightens: null
---

Every image's last **build stage** sets `USER`, the user its **program** runs as, to the numeric id of an unprivileged user.

## Why

A process that runs as root inside a container turns any flaw of the program into control of the container, and a misconfigured one into control of the host, while only a numeric id can be verified as not root before the process starts — least privilege.

It states for its own case what process-runs-with-only-the-rights-its-job-needs demands in general; that rule stays in the `code` slice, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```dockerfile title="Avoid"
FROM node:22.11.0-bookworm-slim@sha256:66abef25028edbf19b3e6fa5d293a19adfdfe6cc2e8fd9ca7392c3f6f0c64615
WORKDIR /app
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/orders-server.js"]
```

```dockerfile title="Prefer"
FROM node:22.11.0-bookworm-slim@sha256:66abef25028edbf19b3e6fa5d293a19adfdfe6cc2e8fd9ca7392c3f6f0c64615
WORKDIR /app
COPY --from=build /app/dist ./dist
USER 1000:1000
CMD ["node", "dist/orders-server.js"]
```
