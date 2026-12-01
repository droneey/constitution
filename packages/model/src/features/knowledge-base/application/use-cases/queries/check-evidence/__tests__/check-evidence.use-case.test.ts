import { describe, expect, it } from 'bun:test';

import { EvidenceStatus } from '../../../../../domain/marker/services';
import { ChapterId } from '../../../../../domain/shelf/value-objects';
import { createSyntaxTreesFake } from '../../../../contracts/__tests__/syntax-trees.fake';
import {
  buildBookAt,
  buildDeclaration,
  markLibrary,
  requireBook,
} from '../../../__tests__/books.fixtures';
import { InputProblemCode, InputStatus } from '../../../shared/parse-chapters';
import { createCheckEvidence } from '../check-evidence.use-case';

const checkEvidence = createCheckEvidence({
  ...markLibrary.ports,
  syntaxTrees: createSyntaxTreesFake([]),
});

describe('createCheckEvidence', () => {
  it.each([
    {
      condition: 'its books by their ids',
      declaration: 'python',
      library: [
        requireBook(markLibrary, 'mark'),
      ],
    },
    {
      condition: 'its books by their paths',
      declaration: 'python-at',
      library: [
        buildBookAt('mark', './node_modules/mark', markLibrary),
      ],
    },
  ])(
    "should check a unit's files against the declaration it reads from its text, naming $condition",
    ({ declaration, library }) => {
      // Act
      const evidence = checkEvidence({
        declaration: buildDeclaration(declaration),
        files: [
          {
            path: 'README.md',
            text: 'readme',
          },
        ],
        library,
      });

      // Assert
      expect(evidence).toStrictEqual({
        status: EvidenceStatus.Decided,
        undeclared: [],
        unevidenced: [
          ChapterId.create('python'),
        ],
        unmarked: [
          'README.md',
        ],
      });
    },
  );

  it('should refuse a declaration whose text it cannot read, never answering it as one that declares nothing', () => {
    // Act
    const answer = checkEvidence({
      declaration: {
        name: 'constitution.yaml',
        text: 'books: [mark:code',
      },
      files: [
        {
          path: 'README.md',
          text: 'readme',
        },
      ],
      library: [
        requireBook(markLibrary, 'mark'),
      ],
    });

    // Assert
    expect(answer).toStrictEqual({
      status: InputStatus.Refused,
      problems: [
        {
          path: 'declaration',
          problem: InputProblemCode.DeclarationUnreadable,
        },
      ],
    });
  });
});
