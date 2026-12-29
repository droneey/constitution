# Docs releases

`@droneey/docs-releases`: the program
that lays out the docs site's earlier releases beside the current build,
at the build of the docs image.

```bash
KEPT_RELEASES=10 releases <current build> <package manifest> <output folder>
```

It reads the book's release version from the package manifest,
takes up to `KEPT_RELEASES` releases after v0.95.0 that carry the site
as `constitution-docs.tar.gz` with its checksum from the first page of GitHub's releases,
one at a time, and writes into the output folder, which must not exist:

| Path | Holds |
|---|---|
| `site/v<version>/` | each kept release's site, and the current build where no release carries its version |
| `site/versions.json` | the latest version, the latest release when it is kept and the current build otherwise, and every version but the pre-releases, which each site's version menu reads |
| `site/404.html` | the latest version's app shell, which shows the not-found page |
| `server.toml` | the static host's redirects of `/`, `/docs`, `/docs/…` and `llms*.txt` to the latest version, and each document's content security policy |

The site and its configuration are built in a staging folder beside the output
and renamed into place together, so a failed or stopped run publishes nothing.

| Variable | Default | Meaning |
|---|---|---|
| `KEPT_RELEASES` | `10` | releases to keep, from 0 to 100; 0 asks GitHub nothing |
| `GITHUB_REPOSITORY` | `droneey/constitution` | the repository whose releases are read |
| `GITHUB_API_URL` | `https://api.github.com` | GitHub's API |
| `GITHUB_SERVER_URL` | `https://github.com` | where the release assets are downloaded from |
| `GITHUB_TOKEN_FILE` | `/run/secrets/github_token` | a token, sent to the API alone, which lifts its limit of 60 requests an hour |

It ends with 0, 1 for a failure it names, 2 for a malformed argument or variable, 70 for a defect,
and 130 or 143 when an interrupt or a termination stops it.
