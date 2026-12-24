import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildJoinedBook,
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildMarkers,
  buildRule,
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { mapById } from '../../../shared/utils';
import { BookWords } from '../../../vocabulary/value-objects';
import { listCollisionFindings } from '../collision-laws.service';

const buildCollision = prepareFinding(LawFamily.Values, FindingCode.ParameterCollision);

const buildCodeFiles = (parameters: string): BookFilesOf => ({
  'core/_code/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'function',
        kindOf: 'code',
      }),
    ],
    parameters: readYaml(parameters),
  }),
});

const buildReadingRule = (concept: string, parameter: string): ReturnType<typeof buildRule> =>
  buildRule({
    concept,
    level: 'should',
    statement: `Every **${concept}** names \${parameter.${parameter}}.`,
  });

const findCollisions = (read: ReadBook): readonly Finding[] =>
  listCollisionFindings(
    BookWords.create(read, BookValues.create(read)),
    {
      chapters: mapById(read.chapters),
      markers: read.markers,
      parameters: mapById(read.parameters),
      rules: read.rules,
    },
    read.places,
  );

const collisions = [
  buildCollision('fault-word', 'suffix-word', 'error', 'core:code'),
];

describe('listCollisionFindings', () => {
  it('should find nothing when no two parameters seen at a place give one word', () => {
    // Act
    const findings = findCollisions(readStdWith());

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly rules: BookFilesOf;
  }>([
    {
      condition: 'no rule reads one of them',
      found: collisions,
      rules: {},
    },
    {
      condition: 'one of the concepts the first is read about is the genus of the second’s',
      found: collisions,
      rules: {
        'core/_code/rules/fault-code.md': buildReadingRule('code', 'fault-word'),
        'core/_code/rules/fault-function.md': buildReadingRule('function', 'fault-word'),
      },
    },
    {
      condition: 'the first’s concept is kin of only one of the second’s',
      found: collisions,
      rules: {
        'core/_code/rules/fault-function.md': buildReadingRule('function', 'fault-word'),
        'core/_code/rules/suffix-code.md': buildReadingRule('code', 'suffix-word'),
      },
    },
    {
      condition: 'the first’s concept is no kin of the second’s',
      found: [],
      rules: {
        'core/_code/rules/fault-function.md': buildReadingRule('function', 'fault-word'),
      },
    },
    {
      condition: 'the two share one concept and not another',
      found: [],
      rules: {
        'core/_code/rules/fault-function.md': buildReadingRule('function', 'fault-word'),
        'languages/@python/_style/rules/fault-module.md': buildReadingRule('module', 'fault-word'),
      },
    },
  ])(
    'should find two text parameters that give one word, read about kin concepts, when $condition',
    ({ found, rules }) => {
      // Arrange
      const read = readStdWith({
        ...buildCodeFiles(`
          - { id: fault-word, type: text, default: Error, tighten: ~ }
          - { id: max-faults, type: number, default: Error, tighten: lower }
        `),
        ...rules,
      });

      // Act
      const findings = findCollisions(read);

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );

  it('should find each pair of text and list parameters that give one word', () => {
    // Arrange
    const read = readStdWith(
      buildCodeFiles(`
        - { id: fault-word, type: text, default: Error, tighten: ~ }
        - { id: fault-words, type: list, default: [Error], tighten: ~ }
      `),
    );

    // Act
    const findings = findCollisions(read);

    // Assert
    expect(findings).toStrictEqual([
      buildCollision('fault-word', 'fault-words', 'error', 'core:code'),
      buildCollision('fault-word', 'suffix-word', 'error', 'core:code'),
      buildCollision('fault-words', 'suffix-word', 'error', 'core:code'),
    ]);
  });

  it('should find two parameters that a chapter sets to one word at the first place that sees both', () => {
    // Arrange
    const read = readStdWith({
      'languages/@python/chapter.yaml': buildYamlFile(`
        requires: []
        sets:
          suffix-word: { value: Exc, in: [module] }
          tag-word: { value: Exc, in: [] }
      `),
      'languages/@python/vocabulary.yaml': buildVocabulary({
        concepts: [
          buildConcept({
            id: 'module',
            kindOf: 'code',
          }),
        ],
        parameters: readYaml('- { id: tag-word, type: text, default: Tag, tighten: ~ }'),
      }),
    });

    // Act
    const findings = findCollisions(read);

    // Assert
    expect(findings).toStrictEqual([
      buildCollision('suffix-word', 'tag-word', 'exc', 'python'),
    ]);
  });

  it("should put a collision with a required book's parameter on the book's own", () => {
    // Arrange
    const own = buildReadBook('corp', {
      'book.yaml': buildYamlFile('{ id: corp, requires: [std] }'),
      'core/chapter.yaml': buildYamlFile('{ requires: [], sets: {} }'),
      'core/markers.yaml': buildMarkers(),
      'core/vocabulary.yaml': buildVocabulary({
        parameters: readYaml('- { id: tag-word, type: text, default: Error, tighten: ~ }'),
      }),
    });
    const { read } = buildJoinedBook(own, [
      readStdWith(),
    ]);

    // Act
    const findings = findCollisions(read);

    // Assert
    expect(findings).toStrictEqual([
      buildCollision('tag-word', 'std/suffix-word', 'error', 'core'),
    ]);
  });
});
