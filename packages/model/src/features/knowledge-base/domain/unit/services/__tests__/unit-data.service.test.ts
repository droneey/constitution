import { describe, expect, it } from 'bun:test';

import { requireDefined } from '../../../shared/utils';
import { UnitFolder } from '../../value-objects';
import type { UnitData } from '../unit-data.service';
import { checkIsUnderData, listUnits } from '../unit-data.service';

const unitOf = (folder: string, globs: readonly string[] = []): UnitData => ({
  data: globs,
  folder: requireDefined(UnitFolder.read(folder), 'a fixture folder is relative'),
});

describe('checkIsUnderData', () => {
  it.each<{
    readonly condition: string;
    readonly isUnder: boolean;
    readonly path: string;
  }>([
    {
      condition: "when the root's data holds it",
      isUnder: true,
      path: 'vendor/lib/a.ts',
    },
    {
      condition: "when a unit's data holds it from that unit's folder",
      isUnder: true,
      path: 'apps/a/goldens/presets.gen/biome.jsonc',
    },
    {
      condition: 'when the same glob lies outside the unit that declares it',
      isUnder: false,
      path: 'goldens/presets.gen/biome.jsonc',
    },
    {
      condition: 'when no data holds it',
      isUnder: false,
      path: 'apps/a/src/a.ts',
    },
  ])('should answer $isUnder $condition', ({ isUnder, path }) => {
    // Act
    const answer = checkIsUnderData(
      [
        unitOf('', [
          'vendor/**',
        ]),
        unitOf('apps/a', [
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
  it('should keep every declaration no enclosing unit leaves out as data, in its order', () => {
    // Arrange
    const app = unitOf('apps/a');
    const root = unitOf('', [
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

  it("should leave out a declaration under an enclosing unit's data, and let only units leave paths out", () => {
    // Arrange
    const root = unitOf('', [
      'fixtures/polyglot/constitution.yaml',
    ]);
    const app = unitOf('apps/a', [
      'goldens/**',
    ]);
    const service = unitOf('fixtures/polyglot/svc');
    const source = unitOf('apps/a/src', [
      'gen/',
    ]);

    // Act
    const units = listUnits([
      unitOf('apps/a/goldens/x'),
      unitOf('fixtures/polyglot', [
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

  it('should keep a unit that only shares the start of its name with data', () => {
    // Arrange
    const units = [
      unitOf('', [
        'fixtures/',
      ]),
      unitOf('fixtures-live'),
    ];

    // Act
    const kept = listUnits(units);

    // Assert
    expect(kept).toStrictEqual(units);
  });
});
