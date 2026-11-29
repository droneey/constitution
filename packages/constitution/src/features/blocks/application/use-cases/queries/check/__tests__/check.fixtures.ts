import type { Files, Source } from '../../../../../__tests__/constitution.fixtures';
import { sourceOf } from '../../../../../__tests__/constitution.fixtures';
import { createFakeFileTree } from '../../../../../__tests__/file-tree.fake';
import { loadConstitution } from '../steps/load-constitution';

type ConstitutionLoaded = ReturnType<typeof loadConstitution>;

interface PackSourceInput {
  readonly base: Readonly<Files>;
  readonly folder?: string;
  readonly pack: Readonly<Files>;
}

const packSourceOf = (
  input: PackSourceInput,
): Source & {
  base: NonNullable<Parameters<typeof loadConstitution>[0]['base']>;
} => ({
  ...sourceOf(input.pack),
  base: {
    folder: input.folder ?? '.droneey/constitution',
    tree: createFakeFileTree(input.base),
  },
});

const loadedOf = (
  files: Readonly<Files>,
  repositoryFiles: Readonly<Files> = files,
): ConstitutionLoaded => loadConstitution(sourceOf(files, repositoryFiles));

const packLoadedOf = (input: PackSourceInput): ConstitutionLoaded =>
  loadConstitution(packSourceOf(input));

export { loadedOf, packLoadedOf, packSourceOf };
