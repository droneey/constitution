import { readDeclaration } from '../../../../domain/declaration/services';
import { readGlobList } from '../../../../domain/place/value-objects';
import type { UnitExclude } from '../../../../domain/unit/services';
import { listUnits } from '../../../../domain/unit/services';
import type { UnitFolder } from '../../../../domain/unit/value-objects';
import type { ReadingDependencies } from '../../queries/read-book';

interface UnitText {
  readonly folder: UnitFolder;
  readonly text: string;
}

const readUnits = (
  ports: ReadingDependencies,
  declarations: readonly UnitText[],
): readonly UnitExclude[] =>
  listUnits(
    declarations.map(({ folder, text }) => ({
      exclude: readGlobList(
        // Stryker disable next-line ArrayDeclaration: the mutant's one glob names a path no project's file lies at
        readDeclaration(folder, ports.yamlReader.read(text)).record?.exclude ?? [],
      ),
      folder,
    })),
  );

export type { UnitText };
export { readUnits };
