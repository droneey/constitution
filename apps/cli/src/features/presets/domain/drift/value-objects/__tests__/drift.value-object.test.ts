import { describe, expect, it } from 'bun:test';

import { FileFormat } from '@droneey/constitution-model';

import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import type { FormatText } from '../../../splice/value-objects';
import { FileText, WholeText } from '../../../splice/value-objects';
import type { Difference } from '../difference.value-object';
import { DifferenceKind } from '../difference.value-object';
import type { GeneratedChange } from '../drift.value-object';
import { Drift } from '../drift.value-object';

const unparsable: FormatText = {
  ...WholeText,
  parse: () => FileText.unparsed,
};

const buildChange = (now: string | undefined): GeneratedChange => ({
  file: {
    content: 'b',
    format: FileFormat.Text,
    path: buildPath('a.txt'),
    unit: buildPath(''),
  },
  next: 'b',
  now,
  path: buildPath('a.txt'),
  temporaryFolder: buildPath('tmp'),
});

describe('Drift.listGeneratedDifferences', () => {
  it.each<{
    readonly condition: string;
    readonly differences: readonly Difference[];
    readonly format: FormatText;
    readonly now: string | undefined;
  }>([
    {
      condition: 'when the file holds another text',
      differences: [
        {
          kind: DifferenceKind.Changed,
          leaves: [
            [],
          ],
          path: buildPath('a.txt'),
        },
      ],
      format: WholeText,
      now: 'a',
    },
    {
      condition: 'when the file is missing',
      differences: [
        {
          kind: DifferenceKind.Missing,
          leaves: [],
          path: buildPath('a.txt'),
        },
      ],
      format: WholeText,
      now: undefined,
    },
    {
      condition: 'when the file holds a text its format cannot read',
      differences: [
        {
          kind: DifferenceKind.Changed,
          leaves: [],
          path: buildPath('a.txt'),
        },
      ],
      format: unparsable,
      now: 'a',
    },
    {
      condition: 'when the file already holds its text',
      differences: [],
      format: WholeText,
      now: 'b',
    },
  ])('should name the difference $condition', ({ differences, format, now }) => {
    // Act
    const listed = Drift.listGeneratedDifferences(buildChange(now), format);

    // Assert
    expect(listed).toStrictEqual(differences);
  });
});

describe('Drift.createExtraDifference', () => {
  it('should name an extra file with no leaves when a file is to be removed', () => {
    // Act
    const difference = Drift.createExtraDifference({
      now: 'a',
      path: buildPath('a.txt'),
      temporaryFolder: buildPath('tmp'),
    });

    // Assert
    expect(difference).toStrictEqual({
      kind: DifferenceKind.Extra,
      leaves: [],
      path: buildPath('a.txt'),
    });
  });
});
