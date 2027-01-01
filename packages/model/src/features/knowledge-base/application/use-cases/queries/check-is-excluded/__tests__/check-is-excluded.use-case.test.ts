import { describe, expect, it } from 'bun:test';

import { requireDefined } from '../../../../../domain/shared/utils';
import { UnitFolder } from '../../../../../domain/unit/value-objects';
import { buildDeclaration, markLibrary } from '../../../__tests__/books.fixtures';
import { createCheckIsExcluded } from '../check-is-excluded.use-case';

const buildFolder = (text: string): UnitFolder =>
  requireDefined(UnitFolder.read(text), 'a fixture folder is relative');

describe('createCheckIsExcluded', () => {
  it.each<{
    readonly condition: string;
    readonly isUnder: boolean;
    readonly path: string;
  }>([
    {
      condition: "when the root's exclude holds it",
      isUnder: true,
      path: 'vendor/lib/.droneey/constitution/presets.gen/biome.jsonc',
    },
    {
      condition: 'when no exclude holds it',
      isUnder: false,
      path: 'apps/a/.droneey/constitution/presets.gen/biome.jsonc',
    },
  ])('should answer $isUnder $condition', ({ isUnder, path }) => {
    // Act
    const answer = createCheckIsExcluded(markLibrary.ports)({
      declarations: [
        {
          folder: buildFolder(''),
          text: buildDeclaration('python').text,
        },
        {
          folder: buildFolder('apps/a'),
          text: buildDeclaration('bad').text,
        },
      ],
      path,
    });

    // Assert
    expect(answer).toBe(isUnder);
  });
});
