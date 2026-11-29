import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  conceptOf,
  mapOf,
  readBookOf,
  readJoinedBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  chapterOf,
  markersOf,
  parameterOf,
  readStdWith,
  ruleOf,
  setOf,
  vocabularyOf,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { BookWords } from '../../../vocabulary/value-objects';
import { listCollisionFindings } from '../collision-laws.service';

const faultWordFiles: BookFilesOf = {
  'core/_code/vocabulary.yaml': vocabularyOf({
    concepts: [
      conceptOf({
        id: 'function',
        kindOf: 'code',
        definition: 'A **function** is code that takes inputs.',
      }),
    ],
    parameters: [
      parameterOf({
        fallback: 'Error',
        id: 'fault-word',
        tighten: undefined,
        type: 'text',
      }),
      parameterOf({
        fallback: 'Error',
        id: 'max-faults',
        tighten: 'lower',
        type: 'number',
      }),
    ],
  }),
};

const sameWordFiles: BookFilesOf = {
  'core/_code/vocabulary.yaml': vocabularyOf({
    concepts: [
      conceptOf({
        id: 'function',
        kindOf: 'code',
        definition: 'A **function** is code that takes inputs.',
      }),
    ],
    parameters: [
      parameterOf({
        fallback: 'Same',
        id: 'alpha-word',
        tighten: undefined,
        type: 'text',
      }),
      parameterOf({
        fallback: 'Same',
        id: 'beta-word',
        tighten: undefined,
        type: 'text',
      }),
    ],
  }),
};

const readsAbout = (concept: string, parameter: string): ReturnType<typeof ruleOf> =>
  ruleOf({
    concept,
    level: 'should',
    statement: `Every **${concept}** names ${writeVariable(`parameter.${parameter}`)}.`,
  });

const findCollisions = (read: ReadBook): readonly Finding[] => {
  const words = BookWords.create(read, BookValues.create(read));

  return listCollisionFindings(
    words,
    {
      chapters: new Map(
        read.chapters.map((chapter) => [
          chapter.id,
          chapter,
        ]),
      ),
      markers: read.markers,
      parameters: new Map(
        read.parameters.map((parameter) => [
          parameter.id,
          parameter,
        ]),
      ),
      rules: read.rules,
    },
    read.places,
  );
};

describe('listCollisionFindings', () => {
  it('should find nothing when no two parameters seen at a place give one word', () => {
    // Act
    const findings = findCollisions(readStdWith());

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find two text parameters that give one word, one of them read by no rule', () => {
    // Act
    const findings = findCollisions(readStdWith(faultWordFiles));

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.ParameterCollision,
        'fault-word',
        'suffix-word',
        'error',
        'core/_code',
      ],
    ]);
  });

  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly path: string;
  }>([
    {
      concept: 'code',
      condition: 'a rule reads one about code, the genus of module, which the other is read about',
      found: [
        [
          FindingCode.ParameterCollision,
          'fault-word',
          'suffix-word',
          'error',
          'core/_code',
        ],
      ],
      path: 'core/_code/rules/keep-faulty.md',
    },
    {
      concept: 'function',
      condition: 'a rule reads one about function, no kin of module',
      found: [],
      path: 'core/_code/rules/keep-faulty.md',
    },
    {
      concept: 'module',
      condition: 'a rule reads one about module, which the other is read about too',
      found: [],
      path: 'languages/@python/_style/rules/keep-faulty.md',
    },
  ])(
    'should find two parameters that give one word, read about kin concepts, when $condition',
    ({ concept, found, path }) => {
      // Act
      const findings = findCollisions(
        readStdWith({
          ...faultWordFiles,
          [path]: ruleOf({
            concept,
            level: 'should',
            statement: `Every **${concept}** names its fault ${writeVariable('parameter.fault-word')}.`,
          }),
        }),
      );

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it('should find each pair of text and list parameters that give one word', () => {
    // Arrange
    const read = readStdWith({
      'core/_code/vocabulary.yaml': vocabularyOf({
        concepts: [
          conceptOf({
            id: 'function',
            kindOf: 'code',
            definition: 'A **function** is code that takes inputs.',
          }),
        ],
        parameters: [
          parameterOf({
            fallback: 'Error',
            id: 'fault-word',
            tighten: undefined,
            type: 'text',
          }),
          parameterOf({
            fallback: [
              'Error',
            ],
            id: 'fault-words',
            tighten: undefined,
            type: 'list',
          }),
        ],
      }),
    });

    // Act
    const findings = findCollisions(read);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.ParameterCollision,
        'fault-word',
        'fault-words',
        'error',
        'core/_code',
      ],
      [
        FindingCode.ParameterCollision,
        'fault-word',
        'suffix-word',
        'error',
        'core/_code',
      ],
      [
        FindingCode.ParameterCollision,
        'fault-words',
        'suffix-word',
        'error',
        'core/_code',
      ],
    ]);
  });

  it('should find two parameters that a chapter sets to one word at the first place that sees both', () => {
    // Arrange
    const read = readStdWith({
      'languages/@python/chapter.yaml': chapterOf({
        'suffix-word': setOf('Exc', [
          'module',
        ]),
        'tag-word': setOf('Exc'),
      }),
      'languages/@python/vocabulary.yaml': vocabularyOf({
        concepts: [
          conceptOf({
            id: 'module',
            kindOf: 'code',
            definition: 'A **module** is **code** in Python.',
          }),
        ],
        parameters: [
          parameterOf({
            fallback: 'Tag',
            id: 'tag-word',
            tighten: undefined,
            type: 'text',
          }),
        ],
      }),
    });

    // Act
    const findings = findCollisions(read);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.ParameterCollision,
        'suffix-word',
        'tag-word',
        'exc',
        'python',
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly rules: BookFilesOf;
  }>([
    {
      condition: 'only one of the first’s concepts is kin of the second’s',
      found: [
        [
          FindingCode.ParameterCollision,
          'alpha-word',
          'beta-word',
          'same',
          'core/_code',
        ],
      ],
      rules: {
        'core/_code/rules/alpha-code.md': readsAbout('code', 'alpha-word'),
        'core/_code/rules/alpha-function.md': readsAbout('function', 'alpha-word'),
        'languages/@python/_style/rules/beta-module.md': readsAbout('module', 'beta-word'),
      },
    },
    {
      condition: 'the first’s concept is kin of only one of the second’s',
      found: [
        [
          FindingCode.ParameterCollision,
          'alpha-word',
          'beta-word',
          'same',
          'core/_code',
        ],
      ],
      rules: {
        'core/_code/rules/alpha-function.md': readsAbout('function', 'alpha-word'),
        'core/_code/rules/beta-code.md': readsAbout('code', 'beta-word'),
        'languages/@python/_style/rules/beta-module.md': readsAbout('module', 'beta-word'),
      },
    },
    {
      condition: 'the two share one concept and not another',
      found: [],
      rules: {
        'core/_code/rules/alpha-function.md': readsAbout('function', 'alpha-word'),
        'languages/@python/_style/rules/alpha-module.md': readsAbout('module', 'alpha-word'),
        'languages/@python/_style/rules/beta-module.md': readsAbout('module', 'beta-word'),
      },
    },
  ])(
    'should find two parameters that give one word, read about several concepts, when $condition',
    ({ found, rules }) => {
      // Arrange
      const read = readStdWith({
        ...sameWordFiles,
        ...rules,
      });

      // Act
      const findings = findCollisions(read);

      // Assert
      expect(readMeanings(findings)).toStrictEqual(found);
    },
  );

  it("should put a collision with a required book's parameter on the book's own", () => {
    // Arrange
    const own = readBookOf('corp', {
      'book.yaml': {
        yaml: mapOf({
          id: 'corp',
          requires: [
            'std',
          ],
        }),
      },
      'core/chapter.yaml': chapterOf({}),
      'core/markers.yaml': markersOf(),
      'core/vocabulary.yaml': vocabularyOf({
        parameters: [
          parameterOf({
            fallback: 'Error',
            id: 'tag-word',
            tighten: undefined,
            type: 'text',
          }),
        ],
      }),
    });

    // Act
    const findings = findCollisions(
      readJoinedBookOf(own, [
        readStdWith(),
      ]).read,
    );

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.ParameterCollision,
        'tag-word',
        'std/suffix-word',
        'error',
        'core',
      ],
    ]);
  });
});
