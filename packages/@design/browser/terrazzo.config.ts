import { createTerrazzoConfig } from '@droneey/design-terrazzo-browser';
import type { ConfigInit } from '@terrazzo/parser';

const config: ConfigInit = createTerrazzoConfig({
  constantsDir: 'src/theme/constants/',
  outDir: new URL('./', import.meta.url),
  tailwindDir: 'src/integrations/tailwind/',
  themeDir: 'src/theme/',
});

export default config;
