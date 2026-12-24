import { describe, expect, it } from 'bun:test';

import { EvidenceStatus } from '../../../../../domain/marker/services';
import { ChapterId } from '../../../../../domain/shelf/value-objects';
import { createSyntaxTreesFake } from '../../../../contracts/__tests__/syntax-trees.fake';
import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  buildRefusal,
  markLibrary,
  unreadableDeclaration,
} from '../../../__tests__/books.fixtures';
import { InputProblemCode } from '../../../shared/parse-chapters';
import { createCheckEvidence } from '../check-evidence.use-case';

const checkEvidence = createCheckEvidence({
  ...markLibrary.ports,
  syntaxTrees: createSyntaxTreesFake([]),
});

const files = [
  {
    path: 'README.md',
    text: 'readme',
  },
];

describe('createCheckEvidence', () => {
  it.each([
    {
      book: buildBook('mark', markLibrary),
      condition: 'its books by their ids',
      declaration: 'python',
    },
    {
      book: buildBookAt('mark', markLibrary),
      condition: 'its books by their paths',
      declaration: 'python-at',
    },
  ])(
    "should check a unit's files against the declaration it reads from its text, naming $condition",
    ({ book, declaration }) => {
      // Act
      const evidence = checkEvidence({
        declaration: buildDeclaration(declaration),
        files,
        library: [
          book,
        ],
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
      declaration: unreadableDeclaration,
      files,
      library: [
        buildBook('mark', markLibrary),
      ],
    });

    // Assert
    expect(answer).toStrictEqual(
      buildRefusal('declaration', InputProblemCode.DeclarationUnreadable),
    );
  });
});
