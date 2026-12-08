import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'bun:test';

const book = path.join(import.meta.dir, '../../../..');
const chapter = 'implementations/@ast-grep';

function readYaml(file: string): unknown {
  return Bun.YAML.parse(readFileSync(path.join(book, file), 'utf8'));
}

function listFiles(pattern: string): readonly string[] {
  return [
    ...new Bun.Glob(`${chapter}/${pattern}`).scanSync({
      cwd: book,
    }),
  ].sort();
}

// Why: ast-grep 0.51.1 passes a case file whose id names no loaded rule, and runs no case for a
// plugin that has none, so the plugins and their cases are paired here.
const plugins = listFiles('_*/presets/plugins/*/*.yaml').map((plugin) => ({
  cases: plugin.replace('/plugins/', '/__tests__/').replace(/\.yaml$/u, '.test.yaml'),
  plugin,
}));

describe('the ast-grep plugins', () => {
  it.each(plugins)(
    'should hold $plugin by valid and invalid cases of its id',
    ({ cases, plugin }) => {
      // Arrange
      const id = readFileSync(path.join(book, plugin), 'utf8').match(/^id: (\S+)$/mu)?.[1];

      // Act
      const read = readYaml(cases);

      // Assert
      expect(read).toMatchObject({
        id,
        invalid: expect.arrayContaining([
          expect.any(String),
        ]),
        valid: expect.arrayContaining([
          expect.any(String),
        ]),
      });
    },
  );

  it('should leave no case file without its plugin', () => {
    // Arrange
    const expected = plugins.map(({ cases }) => cases).sort();

    // Act
    const cases = listFiles('_*/presets/__tests__/**/*');

    // Assert
    expect(cases).toStrictEqual(expected);
  });

  it("should load every slice's plugins and cases in the test config", () => {
    // Arrange
    const slices = [
      ...new Set(plugins.map(({ plugin }) => plugin.split('/presets/')[0])),
    ];

    // Act
    const config = readYaml('sgconfig.plugins.yaml');

    // Assert
    expect(config).toStrictEqual({
      ruleDirs: slices.map((slice) => `${slice}/presets/plugins`),
      testConfigs: slices.map((slice) => ({
        testDir: `${slice}/presets/__tests__`,
      })),
    });
  });
});
