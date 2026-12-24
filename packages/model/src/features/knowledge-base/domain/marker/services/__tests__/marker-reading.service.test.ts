import { describe, expect, it } from 'bun:test';

import { MarkerForm } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { Place } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { MarkerPattern } from '../../value-objects';
import { buildMarker } from '../marker-reading.service';

const buildBadValue = prepareFinding(LawFamily.Records, FindingCode.BadValue);

const place: Place = {
  chapter: ChapterId.create('python'),
  slice: undefined,
};

const buildFormMarker = (form: string): ReturnType<typeof buildMarker> =>
  buildMarker({
    fields: readYamlMap(`{ id: spoon.path, concept: spoon, ${form} }`),
    id: 'spoon.path',
    place,
    where: 'languages/@python/markers.yaml#1',
  });

describe('buildMarker', () => {
  it('should build a glob marker with its fixtures, each list read for its texts and counted whole', () => {
    // Act
    const built = buildFormMarker('glob: ["**/*.spn"], pos: [a.spn], neg: [a.txt, 3], with: [web]');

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
    readonly form: string;
    readonly pattern: MarkerPattern | undefined;
  }>([
    {
      condition: 'a tree-sitter query',
      form: 'tree-sitter: { grammars: [python], query: (call) }',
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
      form: 'tree-sitter: (call)',
      pattern: {
        form: MarkerForm.TreeSitter,
        grammars: [],
        query: undefined,
      },
    },
    {
      condition: 'a regex',
      form: 'regex: spoon',
      pattern: {
        form: MarkerForm.Regex,
        regex: 'spoon',
      },
    },
    {
      condition: 'an event',
      form: 'event: stop',
      pattern: {
        form: MarkerForm.Event,
        name: 'stop',
      },
    },
    {
      condition: 'no form',
      form: 'host: code',
      pattern: undefined,
    },
    {
      condition: 'two forms',
      form: 'event: stop, regex: spoon',
      pattern: undefined,
    },
  ])('should read the pattern when the marker writes $condition', ({ form, pattern }) => {
    // Act
    const built = buildFormMarker(form);

    // Assert
    expect(built.record.pattern).toStrictEqual(pattern);
  });

  it('should find each variable a glob reads that is no parameter, marker or the presets folder', () => {
    // Act
    const built = buildFormMarker(`
      glob: [
        "\${env.HOME}/**",
        "**/\${parameter.ext-word}",
        "\${marker.fork}",
        "\${constitution.presets}/**",
        "\${constitution.root}/**",
      ],
      pos: [a.spn],
      neg: [a.txt]
    `);

    // Assert
    expect(built.findings).toStrictEqual([
      buildBadValue('spoon.path', FindingReason.GlobReadsOther, 'glob', `\${env.HOME}`),
      buildBadValue('spoon.path', FindingReason.GlobReadsOther, 'glob', `\${constitution.root}`),
    ]);
  });
});
