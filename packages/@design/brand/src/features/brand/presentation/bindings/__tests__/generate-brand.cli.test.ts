import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { UnreadableBrandError } from '../../../application/errors';
import { MalformedBrandError } from '../../../domain/brand/errors';
import { createGenerateBrandProgram } from '../generate-brand.cli';

const goldenFilePath = join(import.meta.dir, 'generate-brand.golden.txt');

const runBrand = async (argv: readonly string[], failure?: unknown): Promise<string> => {
  const events: string[] = [];
  const code = await createGenerateBrandProgram({
    generateBrand: async () => {
      events.push('generates the brand\n');

      if (failure !== undefined) {
        throw failure;
      }
    },
    write: (text) => {
      events.push(`output:\n${text}`);
    },
    writeError: (text) => {
      events.push(`error stream:\n${text}`);
    },
  }).run(argv);

  return [
    `$ ${[
      'brand',
      ...argv,
    ].join(' ')}\n`,
    ...events,
    `exit ${code}\n`,
  ].join('');
};

describe('brand', () => {
  it('should generate only when it is asked to, and answer each command line and each failure as the golden file shows', async () => {
    // Act
    const runs = [
      await runBrand([
        'generate',
      ]),
      await runBrand([
        '--help',
      ]),
      await runBrand([
        '-h',
      ]),
      await runBrand([
        'generate',
        '--help',
      ]),
      await runBrand([]),
      await runBrand([
        'render',
      ]),
      await runBrand([
        'render',
        '--help',
      ]),
      await runBrand([
        '--help',
        'generate',
      ]),
      await runBrand([
        'generate',
        '--force',
      ]),
      await runBrand([
        'generate',
        'generate',
      ]),
      await runBrand([
        'generate',
        '-h',
        'now',
      ]),
      await runBrand(
        [
          'generate',
        ],
        new UnreadableBrandError('brand.yaml'),
      ),
      await runBrand(
        [
          'generate',
        ],
        new MalformedBrandError([
          'version',
          'accent',
        ]),
      ),
      await runBrand(
        [
          'generate',
        ],
        new RangeError('broken'),
      ),
      await runBrand(
        [
          'generate',
        ],
        'broken',
      ),
    ];

    // Assert
    expect(runs.join('\n')).toBe(await Bun.file(goldenFilePath).text());
  });
});
