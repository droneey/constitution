import { createTerrazzoConfig } from '@droneey/design-terrazzo-cli';
import type { ConfigInit } from '@terrazzo/parser';

const config: ConfigInit = createTerrazzoConfig({
  constantsDir: 'src/theme/constants/',
  outDir: new URL('./', import.meta.url),
});

export default config;
