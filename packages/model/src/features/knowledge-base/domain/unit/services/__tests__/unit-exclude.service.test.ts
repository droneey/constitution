import { describe, expect, it } from 'bun:test';

import { requireDefined } from '../../../shared/utils';
import { UnitFolder } from '../../value-objects';
import type { UnitExclude } from '../unit-exclude.service';
import { checkIsExcluded, listUnits } from '../unit-exclude.service';

const buildUnit = (folder: string, globs: readonly string[] = []): UnitExclude => ({
  exclude: globs,
  folder: requireDefined(UnitFolder.read(folder), 'a fixture folder is relative'),
});

describe('checkIsExcluded', () => {
  it.each<{
    readonly condition: string;
    readonly isUnder: boolean;
    readonly path: string;
  }>([
    {
      condition: "when the root's exclude holds it",
      isUnder: true,
      path: 'vendor/lib/a.ts',
    },
    {
      condition: "when a unit's exclude holds it from that unit's folder",
      isUnder: true,
      path: 'apps/a/goldens/presets.gen/biome.jsonc',
    },
    {
      condition: 'when the same glob lies outside the unit that declares it',
      isUnder: false,
      path: 'goldens/presets.gen/biome.jsonc',
    },
    {
      condition: 'when no exclude holds it',
      isUnder: false,
      path: 'apps/a/src/a.ts',
    },
  ])('should answer $isUnder $condition', ({ isUnder, path }) => {
    // Act
    const answer = checkIsExcluded(
      [
        buildUnit('', [
          'vendor/**',
        ]),
        buildUnit('apps/a', [
          'goldens/',
        ]),
      ],
      path,
    );

    // Assert
    expect(answer).toBe(isUnder);
  });
});

describe('listUnits', () => {
  it('should keep every declaration no enclosing unit leaves out by its `exclude`, in its order', () => {
    // Arrange
    const app = buildUnit('apps/a');
    const root = buildUnit('', [
      'apps/b/',
    ]);

    // Act
    const units = listUnits([
      app,
      root,
    ]);

    // Assert
    expect(units).toStrictEqual([
      app,
      root,
    ]);
  });

  it("should leave out a declaration under an enclosing unit's exclude, and let only units leave paths out", () => {
    // Arrange
    const root = buildUnit('', [
      'fixtures/polyglot/constitution.yaml',
    ]);
    const app = buildUnit('apps/a', [
      'goldens/**',
    ]);
    const service = buildUnit('fixtures/polyglot/svc');
    const source = buildUnit('apps/a/src', [
      'gen/',
    ]);

    // Act
    const units = listUnits([
      buildUnit('apps/a/goldens/x'),
      buildUnit('fixtures/polyglot', [
        'svc/**',
      ]),
      app,
      service,
      root,
      source,
    ]);

    // Assert
    expect(units).toStrictEqual([
      app,
      service,
      root,
      source,
    ]);
  });

  it('should keep a unit that only shares the start of its name with an excluded folder', () => {
    // Arrange
    const units = [
      buildUnit('', [
        'fixtures/',
      ]),
      buildUnit('fixtures-live'),
    ];

    // Act
    const kept = listUnits(units);

    // Assert
    expect(kept).toStrictEqual(units);
  });
});
