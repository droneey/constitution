---
level: must
fact-type: code-uses-value
about: {role: value, concept: external-store}
with: []
tightens: null
---

Every **external store** a **component** reads is read through `useSyncExternalStore`, never copied into **state** by a **React effect**.

## Why

A store copied by an effect shows its old value for a render, and concurrent rendering can show two of its values on one screen.

## Examples

```ts title="Avoid"
export const useIsOnline = (): boolean => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = (): void => setIsOnline(navigator.onLine);

    window.addEventListener('online', update);
    window.addEventListener('offline', update);

    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  return isOnline;
};
```

```ts title="Prefer"
const subscribe = (onChange: () => void): (() => void) => {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);

  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
};

export const useIsOnline = (): boolean => useSyncExternalStore(subscribe, () => navigator.onLine);
```
