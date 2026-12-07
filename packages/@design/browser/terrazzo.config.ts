import { createTerrazzoConfig } from './scripts/terrazzo/index.ts';

export default createTerrazzoConfig({
  themeDir: 'src/theme/',
  tailwindDir: 'src/integrations/tailwind/',
  constantsDir: 'src/theme/constants/',
});
