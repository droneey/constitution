# syntax=docker/dockerfile:1

FROM oven/bun:1.4.4-alpine@sha256:4cf82f5686b196504fe119db3fcd9185b191f82ece82c40680e597228ec6070a AS base

WORKDIR /usr/src/app

# Why: the base image's own busybox, openssl and zlib carry known CVEs, and BusyBox's env has no -S,
# which the shebangs of the packages' commands use.
RUN apk add --no-cache busybox=1.37.0-r32 busybox-binsh=1.37.0-r32 coreutils-env=9.11-r0 dumb-init=1.2.5-r4 libcrypto3=3.5.10-r0 libssl3=3.5.10-r0 ssl_client=1.37.0-r32 zlib=1.4-r0 && \
  chown 1000:1000 /usr/src/app

USER 1000

FROM base AS packages-source

# Why: only the manifests, so the install layer is reused until a dependency changes; the globs are the
# workspaces of the root package.json, so a new package needs no line here.
COPY --chown=1000:1000 --parents package.json bun.lock patches/ apps/*/package.json packages/*/package.json packages/@design/*/package.json ./

FROM packages-source AS install-dependencies

SHELL ["/bin/ash", "-o", "pipefail", "-c"]

RUN bun install --frozen-lockfile --ignore-scripts && \
  sha256sum bun.lock | cut -d' ' -f1 > node_modules/.bun-lock-hash

FROM install-dependencies AS builder

COPY --chown=1000:1000 ./ ./

# Why: the install layer ran no scripts, as it holds no sources; with the sources here, the root's install
# script builds every package, then generates every app's files, and no dependency's script runs, as none is trusted.
RUN bun install --frozen-lockfile && \
  bun run --cwd apps/docs build

FROM install-dependencies AS development

ENV NODE_ENV=development

COPY --chown=1000:1000 ./ ./

# Why: as in the builder, the root's install script builds every package and generates every app's files.
RUN bun install --frozen-lockfile

ENTRYPOINT ["dumb-init", "--"]
CMD ["bun", "run", "--cwd", "apps/docs", "run:dev", "--host"]

FROM builder AS releases

ARG KEPT_RELEASES=10

RUN --mount=type=secret,id=github_token,uid=1000 \
  KEPT_RELEASES="$KEPT_RELEASES" bun apps/docs/scripts/fetch-releases/main.ts apps/docs/.output/public packages/book-standard/package.json /usr/src/app/releases/site /usr/src/app/releases/server.toml

FROM base AS production

COPY --from=joseluisq/static-web-server:2.44.1@sha256:94618e3d17802265a21926217e6f9e7832b311b6fbf5933684001739fafed06a /static-web-server /usr/local/bin/static-web-server
COPY --chown=1000:1000 --from=releases /usr/src/app/releases/site ./public
COPY --chown=1000:1000 --from=releases /usr/src/app/releases/server.toml ./

ENTRYPOINT ["dumb-init", "--"]
CMD ["static-web-server", "--port", "3000", "--root", "/usr/src/app/public", "--page404", "404.html", "--compression", "true", "--redirect-trailing-slash", "true", "--health", "true", "--config-file", "/usr/src/app/server.toml"]
