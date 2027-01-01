import type { DeclarationAndLibrary } from '@droneey/constitution-model';

import type { FileInFolder } from '../../shared/value-objects';
import { ProjectPath } from '../../shared/value-objects';

const DECLARATION = 'constitution.yaml';

interface UnitText {
  readonly folder: string;
  readonly text: string;
}

const DeclarationFiles = {
  buildDeclaration: ({ folder, text }: UnitText): DeclarationAndLibrary['declaration'] => ({
    name: ProjectPath.writeIn(folder, DECLARATION),
    text,
  }),
  checkHasRoot: (declarations: readonly Pick<UnitText, 'folder'>[]): boolean =>
    declarations.some(({ folder }) => folder === ''),
  list: (files: readonly ProjectPath[]): readonly FileInFolder[] =>
    ProjectPath.listNamed(files, DECLARATION),
};

export type { UnitText };
export { DECLARATION, DeclarationFiles };
