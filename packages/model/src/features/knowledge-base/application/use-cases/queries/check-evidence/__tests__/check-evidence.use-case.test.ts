import { describe, expect, it } from 'bun:test';

import { EvidenceStatus } from '../../../../../domain/marker/services';
import { ChapterId } from '../../../../../domain/shelf/value-objects';
import { createSyntaxTreesFake } from '../../../../contracts/__tests__/syntax-trees.fake';
import { bookIn, declarationOf, markLibrary } from '../../../__tests__/books.fixtures';
import { InputProblemCode } from '../../../shared/parse-chapters';
import { createCheckEvidence } from '../check-evidence.use-case';

const checkEvidence = createCheckEvidence({
  ...markLibrary.ports,
  syntaxTrees: createSyntaxTreesFake([]),
});

describe('createCheckEvidence', () => {
  it("should check a unit's files against the declaration it reads from its text", () => {
    // Act
    const evidence = checkEvidence({
      declaration: declarationOf('python'),
      files: [
        {
          path: 'README.md',
          text: 'readme',
        },
      ],
      library: [
        bookIn(markLibrary, 'mark'),
      ],
    });

    // Assert
    expect(evidence).toStrictEqual({
      status: EvidenceStatus.Decided,
      undeclared: [],
      unevidenced: [
        ChapterId.of('python'),
      ],
      unmarked: [
        'README.md',
      ],
    });
  });

  it('should refuse a declaration whose text it cannot read, never answering it as one that declares nothing', () => {
    // Act
    const answer = checkEvidence({
      declaration: {
        name: 'constitution.yaml',
        text: 'books: [mark/_code',
      },
      files: [
        {
          path: 'README.md',
          text: 'readme',
        },
      ],
      library: [
        bookIn(markLibrary, 'mark'),
      ],
    });

    // Assert
    expect(answer).toStrictEqual({
      isParsed: false,
      problems: [
        {
          path: 'declaration',
          problem: InputProblemCode.DeclarationUnreadable,
        },
      ],
    });
  });
});
