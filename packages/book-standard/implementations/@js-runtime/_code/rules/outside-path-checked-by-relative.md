---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: path
with: []
tightens: outside-path-confined-to-its-root
---

Every **path** built from **outside input** is confined by `path.relative` between real **paths**.
It is resolved with `path.resolve(root, input)`, taken to its real **path** by `fs.realpath` —
of its **folder**, for a file not yet made —
and refused when `path.relative` from the root's real **path** is `..`,
starts with `..` and a separator, or is absolute; where another writer can change the tree,
the file is opened and its handle's `stat()` device
and inode are compared with those of the checked real **path**.

## Why

`path.join` follows every `..` it is given, out of the root,
and a check on the string before it is resolved misses an encoded or nested one.

## Examples

```ts title="Avoid"
export const resolveUpload = (name: string): string => {
  if (name.includes('..')) {
    throw new UploadOutsideRootError(name);
  }
  return path.join(UPLOADS_ROOT, name);
};
```

```ts title="Prefer"
export const resolveUpload = async (name: string): Promise<string> => {
  const root = await realpath(UPLOADS_ROOT);
  const target = await realpath(path.resolve(root, name));
  const relative = path.relative(root, target);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new UploadOutsideRootError(name);
  }
  return target;
};
```
