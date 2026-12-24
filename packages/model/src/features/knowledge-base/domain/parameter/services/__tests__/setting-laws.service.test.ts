import { describe, expect, it } from 'bun:test';

import {
  buildConcept,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { listNoPlaceFindings, listWrongTypeFindings } from '../setting-laws.service';

const buildWrongType = prepareFinding(LawFamily.Values, FindingCode.ValueOfWrongType);

const buildInNoPlace = prepareFinding(LawFamily.Values, FindingCode.SetInNoPlace);

const std = readStdWith();

describe('listWrongTypeFindings', () => {
  it('should find nothing when every default and setting is of its type', () => {
    // Act
    const findings = listWrongTypeFindings(std);

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find a default and settings of another type than their parameter, a list among them', () => {
    // Arrange
    const read = readStdWith({
      'core/_code/vocabulary.yaml': buildVocabulary({
        parameters: readYaml(`
          - { id: max-depth, type: number, default: two spaces, tighten: lower }
          - { id: allocators, type: list, default: [malloc], tighten: superset }
        `),
      }),
      'languages/@python/chapter.yaml': buildYamlFile(`
        requires: []
        sets:
          allocators: { value: 4, in: [] }
          ghost-word: { value: true, in: [] }
          max-lines: { value: true, in: [] }
          suffix-word: { value: [Exc], in: [] }
      `),
    });

    // Act
    const findings = listWrongTypeFindings(read);

    // Assert
    expect(findings).toStrictEqual([
      buildWrongType('max-depth', 'default'),
      buildWrongType('allocators', 'set', 'python'),
      buildWrongType('max-lines', 'set', 'python'),
      buildWrongType('suffix-word', 'set', 'python'),
    ]);
  });
});

describe('listNoPlaceFindings', () => {
  it("should find a setting that holds in a core concept or in one no marker of the chapter's places, an unknown concept skipped", () => {
    // Arrange
    const read = readStdWith({
      'languages/@python/chapter.yaml': buildYamlFile(`
        requires: []
        sets:
          max-lines: { value: 50, in: [code, ghost] }
          suffix-word: { value: Exc, in: [module, script] }
      `),
      'languages/@python/vocabulary.yaml': buildVocabulary({
        concepts: [
          buildConcept({
            id: 'module',
            kindOf: 'code',
          }),
          buildConcept({
            id: 'script',
            kindOf: 'code',
          }),
        ],
      }),
    });

    // Act
    const findings = listNoPlaceFindings(read, BookValues.create(read));

    // Assert
    expect(findings).toStrictEqual([
      buildInNoPlace('python', 'max-lines', 'code'),
      buildInNoPlace('python', 'suffix-word', 'script'),
    ]);
  });

  it('should find nothing when each setting holds in a concept a marker of its chapter places', () => {
    // Act
    const findings = listNoPlaceFindings(std, BookValues.create(std));

    // Assert
    expect(findings).toStrictEqual([]);
  });
});
