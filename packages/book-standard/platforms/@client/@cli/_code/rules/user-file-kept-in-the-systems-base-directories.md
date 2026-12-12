---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: device-file
with: []
tightens: null
---

Every **device file** a **program** keeps for its **user** lives in the base directory of its kind.
**Configuration**, cache, data and **state** each have their own: the one `XDG_CONFIG_HOME`,
`XDG_CACHE_HOME`, `XDG_DATA_HOME` or `XDG_STATE_HOME` names where it is set to an absolute **path**,
on any system; else, on a Unix-like system, the XDG Base Directory specification's default,
whatever folders the system also names; else the known folder the system names.
None lives in a dotfile at the root of the home directory.

## Why

People back up, clear and sync these directories by kind,
so a cache kept beside configuration is backed up for nothing,
configuration kept in a cache is lost when it is cleared and a history kept
as data is synced to every machine, while a relative path in an `XDG_*` variable,
which the specification calls invalid, puts the files wherever the run happens to start —
the XDG Base Directory specification.

## Examples

```ts title="Avoid"
export const configFile = join(homedir(), ".shoprc");
export const cacheDirectory = join(homedir(), ".shop", "cache");
```

```ts title="Prefer"
const resolveBaseDirectory = (variable: string, fallback: string): string => {
  const set = env[variable];
  return set !== undefined && isAbsolute(set) ? set : join(homedir(), fallback);
};

export const configFile = join(resolveBaseDirectory("XDG_CONFIG_HOME", ".config"), "shop", "config.toml");
export const cacheDirectory = join(resolveBaseDirectory("XDG_CACHE_HOME", ".cache"), "shop");
```
