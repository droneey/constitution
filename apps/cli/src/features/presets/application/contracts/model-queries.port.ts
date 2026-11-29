import type {
  BookId,
  CheckFindings,
  DataQuestion,
  DeclarationAndLibrary,
  ParsedInput,
  ProjectAndLibrary,
  UnitFiles,
  UnvalidatedProjectAndLibrary,
} from '@droneey/constitution-model';

/** The project and its library, as `listMissingBooks` reads them. */
type DeclarationsAndLibrary = Pick<ProjectAndLibrary, 'declarations' | 'library'>;

/** The model's queries a write reads the project by, as the model builds them. */
interface ModelQueries {
  readonly checkDeclaration: (input: DeclarationAndLibrary) => CheckFindings;
  readonly checkIsUnderData: (input: DataQuestion) => boolean;
  readonly listMissingBooks: (input: DeclarationsAndLibrary) => readonly BookId[];
  readonly listUnitFiles: (input: ProjectAndLibrary) => UnitFiles;
  readonly parseProjectAndLibrary: (
    input: UnvalidatedProjectAndLibrary,
  ) => ParsedInput<ProjectAndLibrary>;
}

export type { ModelQueries };
