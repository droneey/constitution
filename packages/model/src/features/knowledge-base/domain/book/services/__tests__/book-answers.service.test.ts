import { describe, expect, it } from 'bun:test';

import { BookValues } from '../../../contents/value-objects';
import {
  readYaml,
  readYamlMap,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { buildEntry } from '../../../preset/services/__tests__/preset-laws.fixtures';
import { readConcept } from '../../../vocabulary/value-objects/__tests__/vocabulary.fixtures';
import type { ReadBook } from '../../value-objects';
import type { FileOf } from '../../value-objects/__tests__/read-book.fixtures';
import {
  buildReadBook,
  buildRuleFile,
  buildYamlFile,
} from '../../value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../value-objects/__tests__/std-book.fixtures';
import { listBookAnswers } from '../book-answers.service';

const buildRule = (front: string, statement: string): FileOf =>
  buildRuleFile({
    front: Object.fromEntries(readYamlMap(front)),
    statement,
  });

const answersBook = buildReadBook('std', {
  'book.yaml': buildYamlFile('{ id: std, requires: [] }'),
  'core/_code/markers.yaml': buildYamlFile('[]'),
  'core/_code/rules/call-code.md': buildRule(
    '{ level: must, fact-type: code-calls-code, about: { concept: code } }',
    'Every **code** calls.',
  ),
  'core/_code/rules/call-module.md': buildRule(
    '{ level: should, fact-type: code-calls-code, about: { concept: module } }',
    'Every **module** calls.',
  ),
  'core/_code/rules/artefact-made.md': buildRule(
    '{ level: should, fact-type: artefact-is-made, about: { concept: artefact } }',
    'Every **artefact** is made.',
  ),
  'core/_code/rules/code-plain.md': buildRule(
    '{ level: should, about: { concept: code } }',
    'Every **code** is plain.',
  ),
  'core/_code/rules/code-plain-too.md': buildRule(
    '{ level: should, about: { concept: code } }',
    'Every **code** is plain too.',
  ),
  'core/_code/rules/free-call.md': buildRule(
    '{ level: should, fact-type: code-calls-code }',
    'Calls are free.',
  ),
  'core/_code/rules/free-call-too.md': buildRule(
    '{ level: should, fact-type: code-calls-code }',
    'Calls are free too.',
  ),
  'core/_code/rules/call-layer.md': buildRule(
    '{ level: should, fact-type: layer-calls, about: { concept: layer } }',
    'Every **layer** calls.',
  ),
  'core/_code/rules/doc-width.md': buildRule(
    '{ level: must, fact-type: doc-is-wide, about: { concept: doc } }',
    `Every **doc** is \${parameter.width} wide.`,
  ),
  'core/_code/rules/doc-whole.md': buildRule(
    '{ level: must, about: { concept: doc } }',
    'Every **doc** is whole.',
  ),
  'core/_code/rules/say-it.md': buildRule('{ level: must }', 'Say it.'),
  'core/_code/vocabulary.yaml': buildVocabulary({}),
  'core/chapter.yaml': buildYamlFile('{ requires: [], sets: {} }'),
  'core/markers.yaml': buildYamlFile(`
    - { id: code.regex, concept: code, regex: ts$ }
    - { id: code.tree, concept: code, tree-sitter: { grammars: [typescript], query: (call) } }
    - { id: feature.folder, concept: feature, glob: [src/features/*/] }
    - { id: layer.event, concept: layer, event: save }
    - { id: doc.none, concept: doc }
  `),
  'core/vocabulary.yaml': buildVocabulary({
    concepts: readYaml(`
      - { id: artefact }
      - { id: code, kind-of: artefact }
      - { id: feature, kind-of: artefact }
      - { id: module, kind-of: code, part-of: [feature] }
      - { id: layer, kind-of: artefact }
      - { id: doc }
    `),
  }),
});

const graph = BookValues.create(answersBook).concepts;

const heldBook = {
  ...answersBook,
  concepts: [
    ...answersBook.concepts,
    readConcept('{ id: base/artefact }'),
  ],
  presets: {
    ...answersBook.presets,
    entries: [
      {
        ...buildEntry({
          rule: 'doc-whole',
        }),
        isWhole: true,
      },
      buildEntry({
        rule: 'doc-width',
      }),
      buildEntry({
        rule: 'say-it',
      }),
    ],
  },
};

describe('listBookAnswers', () => {
  it('should pair the rules of one fact type whose subjects are kin, in the order of their ids whatever order the book reads them in', () => {
    // Arrange
    const book: ReadBook = {
      ...answersBook,
      rules: answersBook.rules.toReversed(),
    };

    // Act
    const answers = listBookAnswers(book, graph);

    // Assert
    expect(answers.candidates).toStrictEqual([
      [
        'call-code',
        'call-module',
      ],
    ]);
  });

  it("should list the concepts no content marker marks, a required book's left out", () => {
    // Act
    const answers = listBookAnswers(heldBook, graph);

    // Assert
    expect(answers.conceptsWithoutContent).toStrictEqual([
      'artefact',
      'feature',
      'module',
      'layer',
      'doc',
    ]);
  });

  it('should list the rules reached only through path or event markers', () => {
    // Act
    const answers = listBookAnswers(answersBook, graph);

    // Assert
    expect(answers.reachedOnlyByPath).toStrictEqual([
      'call-layer',
    ]);
  });

  it.each<{
    readonly book: ReadBook;
    readonly condition: string;
    readonly unmetered: readonly string[];
  }>([
    {
      book: answersBook,
      condition: 'no preset entry holds a rule',
      unmetered: [
        'call-code',
        'doc-whole',
        'say-it',
      ],
    },
    {
      book: heldBook,
      condition: 'preset entries hold some rules, wholly or in part',
      unmetered: [
        'call-code',
      ],
    },
  ])(
    'should list the MUSTs $unmetered that read no parameter when $condition',
    ({ book, unmetered }) => {
      // Act
      const answers = listBookAnswers(book, graph);

      // Assert
      expect(answers.unmetered).toStrictEqual(unmetered);
    },
  );

  it('should list the rules no marker reaches, a part whose whole is marked among them, and whether an entry holds each wholly', () => {
    // Act
    const answers = listBookAnswers(heldBook, graph);

    // Assert
    expect(answers.unreached).toStrictEqual([
      {
        about: 'module',
        isHeldWhole: false,
        rule: 'call-module',
      },
      {
        about: 'doc',
        isHeldWhole: true,
        rule: 'doc-whole',
      },
      {
        about: 'doc',
        isHeldWhole: false,
        rule: 'doc-width',
      },
    ]);
  });
});
