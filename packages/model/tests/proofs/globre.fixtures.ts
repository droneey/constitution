import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FIXTURES } from './acceptance.fixtures';

interface GlobreFiles {
  readonly golden: unknown;
  readonly spec: unknown;
}

// Why: globre.yaml's answers are pinned by hand,
// so a defect a join and its translation share still shows.
const readGlobreFiles = (): GlobreFiles => ({
  golden: JSON.parse(readFileSync(join(FIXTURES, 'globre.translations.golden.json'), 'utf8')),
  spec: Bun.YAML.parse(readFileSync(join(FIXTURES, 'globre.yaml'), 'utf8')),
});

export { readGlobreFiles };
