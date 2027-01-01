import { describe, expect, it } from 'bun:test';

import type { Finding, UnitDeclaration } from '@droneey/constitution-model';
import { FindingCode, InputStatus } from '@droneey/constitution-model';

import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import type { BookQueries } from '../book-queries.port';
import type { ModelQueries } from '../model-queries.port';

interface ModelQueriesSuiteInput {
  readonly modelQueries: ModelQueries;
  readonly name: string;
}

const ROOT =
  'books:\n  - std:code\n  - ./node_modules/acme:code\nchapters: []\nexclude:\n  - fixtures/**\nhooks:\n  presets-written: bun run fix\noverrides: []\n';

const MISSPELLED = 'books: []\nchapters: []\ndata: []\noverrides: []\n';

const parseRoot = (modelQueries: ModelQueries): readonly UnitDeclaration[] => {
  const parsed = modelQueries.parseProjectAndLibrary({
    declarations: [
      {
        folder: '',
        library: [],
        text: ROOT,
      },
    ],
  });

  if (parsed.status !== InputStatus.Parsed) {
    throw new Error('the root unit of the suite no longer reads');
  }

  return parsed.input.declarations;
};

const listCodes = (findings: readonly Finding[]): readonly FindingCode[] =>
  findings.map(({ code }) => code);

const runModelQueriesSuite = ({ modelQueries, name }: ModelQueriesSuiteInput): void => {
  describe(name, () => {
    it('should list the books a unit declares, by id and by path, when it reads', () => {
      // Act
      const missing = modelQueries.listMissingBooks({
        declaration: {
          name: 'constitution.yaml',
          text: ROOT,
        },
        library: [],
      });

      // Assert
      expect([
        String(missing.ids),
        String(missing.paths),
      ]).toStrictEqual([
        'std',
        './node_modules/acme',
      ]);
    });

    it("should read a unit's command after a write and a book's id", () => {
      // Act
      const read = [
        modelQueries.readUnitHooks({
          name: 'constitution.yaml',
          text: ROOT,
        }).presetsWritten,
        modelQueries.readBookId({
          files: [
            {
              path: 'book.yaml',
              text: 'id: acme\nrequires: []\n',
            },
          ],
          grammars: [],
          name: './node_modules/acme',
        }),
      ];

      // Assert
      expect(read).toStrictEqual([
        'bun run fix',
        'acme',
      ]);
    });

    it("should tell a path under a unit's `exclude` when it asks", () => {
      // Arrange
      const declarations = parseRoot(modelQueries);

      // Act
      const excluded = modelQueries.checkIsExcluded({
        declarations,
        path: buildPath('fixtures/a/constitution.yaml'),
      });

      // Assert
      expect(excluded).toBe(true);
    });

    it('should find a field spelled wrong when a declaration is checked with no book', () => {
      // Act
      const checked = modelQueries.checkDeclaration({
        declaration: {
          name: 'constitution.yaml',
          text: MISSPELLED,
        },
        library: [],
      });

      // Assert
      expect(listCodes(checked.findings)).toContain(FindingCode.ExtraField);
    });
  });
};

interface BookQueriesSuiteInput {
  readonly bookQueries: BookQueries;
  readonly name: string;
}

const runBookQueriesSuite = ({ bookQueries, name }: BookQueriesSuiteInput): void => {
  describe(name, () => {
    it('should name a book required and not given when a book is checked', () => {
      // Act
      const checked = bookQueries.checkBook({
        book: {
          files: [
            {
              path: 'book.yaml',
              text: 'id: acme\nrequires:\n  - std:code\n',
            },
          ],
          grammars: [],
          name: 'acme',
        },
        library: [],
      });

      // Assert
      expect(String(checked.absent)).toBe('std');
    });
  });
};

export { runBookQueriesSuite, runModelQueriesSuite };
