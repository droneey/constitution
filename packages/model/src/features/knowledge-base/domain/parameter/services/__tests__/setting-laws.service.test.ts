import { describe, expect, it } from 'bun:test';

import { buildConcept, buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildParameter,
  buildSet,
  buildVocabulary,
  readStdWith,
  stdFiles,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import { FindingCode } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { listNoPlaceFindings, listWrongTypeFindings } from '../setting-laws.service';

describe('listWrongTypeFindings', () => {
  it('should find nothing when every default and setting is of its type', () => {
    // Act
    const findings = listWrongTypeFindings(readStdWith());

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find a default and settings of another type than their parameter, a list among them', () => {
    // Arrange
    const read = readStdWith({
      'core/vocabulary.yaml': buildVocabulary({
        concepts: [
          buildConcept({
            id: 'artefact',
            definition: 'An **artefact** is what lies in the repository.',
          }),
          buildConcept({
            id: 'code',
            kindOf: 'artefact',
            definition: '**Code** is an artefact written for a machine.',
          }),
        ],
        'fact-types': [
          buildMap({
            id: 'code-does-thing',
            reading: '<code> does a thing',
            roles: [
              buildMap({
                concept: 'code',
                id: 'code',
              }),
            ],
            with: [],
          }),
        ],
        parameters: [
          buildParameter({
            fallback: 'two spaces',
            id: 'max-lines',
            tighten: 'lower',
            type: 'number',
          }),
          buildParameter({
            fallback: 'Error',
            id: 'suffix-word',
            tighten: undefined,
            type: 'text',
          }),
          buildParameter({
            fallback: [
              'malloc',
            ],
            id: 'allocators',
            tighten: 'superset',
            type: 'list',
          }),
        ],
      }),
      'languages/@python/chapter.yaml': buildChapter({
        allocators: buildSet(4),
        'ghost-word': buildSet(true),
        'max-lines': buildSet(true),
        'suffix-word': buildSet([
          'Exc',
        ]),
      }),
    });

    // Act
    const findings = listWrongTypeFindings(read);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.ValueOfWrongType,
        'max-lines',
        'default',
      ],
      [
        FindingCode.ValueOfWrongType,
        'allocators',
        'set',
        'python',
      ],
      [
        FindingCode.ValueOfWrongType,
        'max-lines',
        'set',
        'python',
      ],
      [
        FindingCode.ValueOfWrongType,
        'suffix-word',
        'set',
        'python',
      ],
    ]);
  });
});

describe('listNoPlaceFindings', () => {
  it("should find a setting that holds in a core concept or in one no marker of the chapter's places, an unknown concept skipped", () => {
    // Arrange
    const read = readStdWith({
      'languages/@python/chapter.yaml': buildChapter({
        'max-lines': buildSet(50, [
          'code',
          'ghost',
        ]),
        'suffix-word': buildSet('Exc', [
          'module',
          'script',
        ]),
      }),
      'languages/@python/vocabulary.yaml': buildVocabulary({
        concepts: [
          buildConcept({
            id: 'module',
            kindOf: 'code',
            definition: 'A **module** is **code** in Python.',
          }),
          buildConcept({
            id: 'script',
            kindOf: 'code',
            definition: 'A **script** is **code** run alone.',
          }),
        ],
      }),
    });

    // Act
    const findings = listNoPlaceFindings(read, BookValues.create(read));

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.SetInNoPlace,
        'python',
        'max-lines',
        'code',
      ],
      [
        FindingCode.SetInNoPlace,
        'python',
        'suffix-word',
        'script',
      ],
    ]);
  });

  it('should find nothing when each setting holds in a concept a marker of its chapter places', () => {
    // Arrange
    const read = readStdWith(stdFiles);

    // Act
    const findings = listNoPlaceFindings(read, BookValues.create(read));

    // Assert
    expect(findings).toStrictEqual([]);
  });
});
