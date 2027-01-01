import type { ProjectFolder } from '../../../../domain/shared/value-objects';
import type { ModelQueries, ProjectFiles, ShippedBooks, VersionControl } from '../../../contracts';

interface ReadingDependencies {
  readonly modelQueries: ModelQueries;
  readonly projectFiles: ProjectFiles;
  readonly shippedBooks: ShippedBooks;
  readonly versionControl: VersionControl;
}

interface Reading {
  readonly dependencies: ReadingDependencies;
  readonly project: ProjectFolder;
}

export type { Reading, ReadingDependencies };
