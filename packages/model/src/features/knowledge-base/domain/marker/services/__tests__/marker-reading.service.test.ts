import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { MarkerForm, writeVariable } from '../../../document/value-objects';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { presetsVariable } from '../../../preset/value-objects';
import type { Place } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { MarkerPattern } from '../../value-objects';
import { buildMarker } from '../marker-reading.service';

const place: Place = {
  chapter: ChapterId.create('python'),
  slice: undefined,
};

const buildFormMarker = (form: Readonly<Record<string, YamlValue>>) =>
  buildMarker({
    fields: buildMap({
      concept: 'spoon',
      id: 'spoon.path',
      ...form,
    }),
    id: 'spoon.path',
    place,
    where: 'languages/@python/markers.yaml#1',
  });

describe('buildMarker', () => {
  it('should build a glob marker with its fixtures, each list read for its texts and counted whole', () => {
    // Act
    const built = buildFormMarker({
      glob: [
        '**/*.spn',
      ],
      neg: [
        'a.txt',
        3,
      ],
      pos: [
        'a.spn',
      ],
      with: [
        'web',
      ],
    });

    // Assert
    expect(built.record).toStrictEqual({
      concept: 'spoon',
      fixtureCounts: {
        negatives: 2,
        positives: 1,
      },
      host: undefined,
      id: 'spoon.path',
      negatives: [
        'a.txt',
      ],
      pattern: {
        form: MarkerForm.Glob,
        globs: [
          '**/*.spn',
        ],
      },
      place,
      positives: [
        'a.spn',
      ],
      with: [
        'web',
      ],
    });
  });

  it.each<{
    readonly condition: string;
    readonly form: Readonly<Record<string, YamlValue>>;
    readonly pattern: MarkerPattern | undefined;
  }>([
    {
      condition: 'a tree-sitter query',
      form: {
        'tree-sitter': buildMap({
          grammars: [
            'python',
          ],
          query: '(call)',
        }),
      },
      pattern: {
        form: MarkerForm.TreeSitter,
        grammars: [
          'python',
        ],
        query: '(call)',
      },
    },
    {
      condition: 'a tree-sitter form that is no map',
      form: {
        'tree-sitter': '(call)',
      },
      pattern: {
        form: MarkerForm.TreeSitter,
        grammars: [],
        query: undefined,
      },
    },
    {
      condition: 'a regex',
      form: {
        regex: 'spoon',
      },
      pattern: {
        form: MarkerForm.Regex,
        regex: 'spoon',
      },
    },
    {
      condition: 'an event',
      form: {
        event: 'stop',
      },
      pattern: {
        form: MarkerForm.Event,
        name: 'stop',
      },
    },
    {
      condition: 'no form',
      form: {},
      pattern: undefined,
    },
    {
      condition: 'two forms',
      form: {
        event: 'stop',
        regex: 'spoon',
      },
      pattern: undefined,
    },
  ])('should read the pattern when the marker writes $condition', ({ form, pattern }) => {
    // Act
    const built = buildFormMarker(form);

    // Assert
    expect(built.record.pattern).toStrictEqual(pattern);
  });

  it('should find each variable a glob reads that is no parameter, marker or the presets folder', () => {
    // Arrange
    const home = writeVariable('env.HOME');

    // Act
    const built = buildFormMarker({
      glob: [
        `${home}/**`,
        `**/${writeVariable('parameter.ext-word')}`,
        writeVariable('marker.fork'),
        `${presetsVariable}/**`,
        `${writeVariable('constitution.root')}/**`,
      ],
      neg: [
        'a.txt',
      ],
      pos: [
        'a.spn',
      ],
    });

    // Assert
    expect(readMeanings(built.findings)).toStrictEqual([
      [
        FindingCode.BadValue,
        'spoon.path',
        FindingReason.GlobReadsOther,
        MarkerForm.Glob,
        home,
      ],
      [
        FindingCode.BadValue,
        'spoon.path',
        FindingReason.GlobReadsOther,
        MarkerForm.Glob,
        writeVariable('constitution.root'),
      ],
    ]);
  });
});
