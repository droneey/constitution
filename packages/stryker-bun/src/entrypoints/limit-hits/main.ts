import { limitHits } from '#/root';

limitHits({
  env: process.env,
  exit: (code) => {
    process.exit(code);
  },
  globalScope: globalThis,
});
