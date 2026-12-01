import type {
  BookFiles,
  BookId,
  CheckFindings,
  DeclarationAndLibrary,
  ExcludeQuestion,
  MissingBooks,
  ParsedInput,
  ProjectAndLibrary,
  UnitFiles,
  UnitHooks,
  UnvalidatedProjectAndLibrary,
} from '@droneey/constitution-model';

interface ModelQueries {
  readonly checkDeclaration: (input: DeclarationAndLibrary) => CheckFindings;
  readonly checkIsExcluded: (input: ExcludeQuestion) => boolean;
  readonly listMissingBooks: (input: DeclarationAndLibrary) => MissingBooks;
  readonly listUnitFiles: (input: ProjectAndLibrary) => UnitFiles;
  readonly parseProjectAndLibrary: (
    input: UnvalidatedProjectAndLibrary,
  ) => ParsedInput<ProjectAndLibrary>;
  readonly readBookId: (book: BookFiles) => BookId | undefined;
  readonly readUnitHooks: (declaration: DeclarationAndLibrary['declaration']) => UnitHooks;
}

export type { ModelQueries };
