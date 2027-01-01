import type { Evidence, ProjectFile } from '../../../../domain/marker/services';
import { checkEvidence, readEvidenceRun, UnitMarking } from '../../../../domain/marker/services';
import type { InputRefusal } from '../../shared/parsed-input';
import { InputStatus } from '../../shared/parsed-input';
import { createReadUnitBooks } from '../../shared/read-unit-books';
import { createReadUnitDeclaration } from '../../shared/read-unit-declaration';
import { runTreeQueries } from '../../shared/run-tree-queries';
import type { CheckingDependencies } from '../check-book';
import type { DeclarationAndLibrary } from '../check-declaration';

/**
 * A unit's declaration, the books it may list, and the unit's files,
 * each with its text where the caller read it.
 */
interface EvidenceQuestion extends DeclarationAndLibrary {
  readonly files: readonly ProjectFile[];
}

/**
 * Checks a unit's files against its declaration:
 * the chapters it does not hold whose markers mark its files,
 * none of a book's chapter it turns off;
 * the chapters it declares or turns off that no evidence covers;
 * and the paths no glob marker that applies in it marks.
 * It answers `texts-needed`, with their paths,
 * where a content marker of a chapter still open needs texts it was not given;
 * called again with them, it decides. It refuses a declaration it cannot read.
 */
const createCheckEvidence =
  (ports: CheckingDependencies) =>
  (input: EvidenceQuestion): Evidence | InputRefusal => {
    const declared = createReadUnitDeclaration(ports)('declaration', input.declaration);

    if (declared.status === InputStatus.Refused) {
      return declared;
    }

    const books = createReadUnitBooks(ports)(declared.input, input.library);
    const marking = UnitMarking.read(books.record, books.library);
    const run = readEvidenceRun(marking, input.files);

    return checkEvidence(
      marking,
      run,
      runTreeQueries(ports.syntaxTrees, run.queries, marking.grammars),
    );
  };

export type { EvidenceQuestion };
export { createCheckEvidence };
