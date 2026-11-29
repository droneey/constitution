import { describe, expect, it } from 'bun:test';

import { BookValues } from '../../../contents/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { PresetEntry } from '../../../preset/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { ReadBook } from '../../value-objects';
import {
  conceptOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
  ruleFileOf,
} from '../../value-objects/__tests__/read-book.fixtures';
import { listBookAnswers } from '../book-answers.service';

const ruleOf = (statement: string, front: Readonly<Record<string, YamlValue>>) =>
  ruleFileOf({
    front: {
      tightens: undefined,
      with: [],
      ...front,
    },
    statement,
  });

const aboutOf = (concept: string): YamlValue =>
  mapOf({
    concept,
    role: 'caller',
  });

const answersBook = readBookOf('std', {
  'book.yaml': {
    yaml: mapOf({
      id: 'std',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': {
    yaml: [],
  },
  'core/_code/rules/call-code.md': ruleOf('Every **code** calls.', {
    about: aboutOf('code'),
    'fact-type': 'code-calls-code',
    level: 'must',
  }),
  'core/_code/rules/call-module.md': ruleOf('Every **module** calls.', {
    about: aboutOf('module'),
    'fact-type': 'code-calls-code',
    level: 'should',
  }),
  'core/_code/rules/artefact-made.md': ruleOf('Every **artefact** is made.', {
    about: aboutOf('artefact'),
    'fact-type': 'artefact-is-made',
    level: 'should',
  }),
  'core/_code/rules/code-plain.md': ruleOf('Every **code** is plain.', {
    about: aboutOf('code'),
    'fact-type': undefined,
    level: 'should',
  }),
  'core/_code/rules/code-plain-too.md': ruleOf('Every **code** is plain too.', {
    about: aboutOf('code'),
    'fact-type': undefined,
    level: 'should',
  }),
  'core/_code/rules/free-call.md': ruleOf('Calls are free.', {
    about: undefined,
    'fact-type': 'code-calls-code',
    level: 'should',
  }),
  'core/_code/rules/free-call-too.md': ruleOf('Calls are free too.', {
    about: undefined,
    'fact-type': 'code-calls-code',
    level: 'should',
  }),
  'core/_code/rules/call-layer.md': ruleOf('Every **layer** calls.', {
    about: aboutOf('layer'),
    'fact-type': 'layer-calls',
    level: 'should',
  }),
  'core/_code/rules/doc-width.md': ruleOf(
    `Every **doc** is ${writeVariable('parameter.width')} wide.`,
    {
      about: aboutOf('doc'),
      'fact-type': 'doc-is-wide',
      level: 'must',
    },
  ),
  'core/_code/rules/doc-whole.md': ruleOf('Every **doc** is whole.', {
    about: aboutOf('doc'),
    'fact-type': undefined,
    level: 'must',
  }),
  'core/_code/rules/say-it.md': ruleOf('Say it.', {
    about: undefined,
    'fact-type': undefined,
    level: 'must',
  }),
  'core/_code/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
  'core/chapter.yaml': {
    yaml: mapOf({
      requires: [],
      sets: mapOf({}),
    }),
  },
  'core/markers.yaml': {
    yaml: [
      mapOf({
        concept: 'code',
        id: 'code.regex',
        regex: 'ts$',
      }),
      mapOf({
        concept: 'code',
        id: 'code.tree',
        'tree-sitter': mapOf({
          grammars: [
            'typescript',
          ],
          query: '(call)',
        }),
      }),
      mapOf({
        concept: 'feature',
        glob: [
          'src/features/*/',
        ],
        id: 'feature.folder',
      }),
      mapOf({
        concept: 'layer',
        event: 'save',
        id: 'layer.event',
      }),
      mapOf({
        concept: 'doc',
        id: 'doc.none',
      }),
    ],
  },
  'core/vocabulary.yaml': {
    yaml: mapOf({
      concepts: [
        conceptOf({
          id: 'artefact',
        }),
        conceptOf({
          id: 'code',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'feature',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'module',
          kindOf: 'code',
          partOf: [
            'feature',
          ],
        }),
        conceptOf({
          id: 'layer',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'doc',
        }),
      ],
      'fact-types': [],
      parameters: [],
    }),
  },
});

const graph = BookValues.create(answersBook).concepts;

const entryOf = (rule: string, isWhole: boolean): PresetEntry => ({
  file: 'biome.json',
  files: new Map(),
  isWhole,
  place: {
    chapter: ChapterId.of('core'),
    slice: '_code',
  },
  presetFile: 'core/_code/presets/biome.yaml',
  rule,
  tool: 'biome',
  with: [],
});

const heldBook = {
  ...answersBook,
  concepts: [
    ...answersBook.concepts,
    {
      admitted: [],
      definition: undefined,
      id: 'base/artefact',
      kindOf: undefined,
      partOf: [],
      place: {
        chapter: ChapterId.of('core'),
        slice: undefined,
      },
      preferred: 'artefact',
      with: [],
    },
  ],
  presets: {
    ...answersBook.presets,
    entries: [
      entryOf('doc-whole', true),
      entryOf('doc-width', false),
      entryOf('say-it', false),
    ],
  },
};

describe('listBookAnswers', () => {
  it('should pair the rules of one fact type whose subjects are kin', () => {
    // Act
    const answers = listBookAnswers(answersBook, graph);

    // Assert
    expect(answers.candidates).toStrictEqual([
      [
        'call-code',
        'call-module',
      ],
    ]);
  });

  it('should pair the rules in the order of their ids whatever order the book reads them in', () => {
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
