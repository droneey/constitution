import { HIT_LIMIT_VARIABLE, limitHits } from '#/root';

globalThis.__stryker__ ??= {};

limitHits({
  exit: (code) => {
    process.exit(code);
  },
  hitLimit: Number(process.env[HIT_LIMIT_VARIABLE]),
  namespace: globalThis.__stryker__,
});
