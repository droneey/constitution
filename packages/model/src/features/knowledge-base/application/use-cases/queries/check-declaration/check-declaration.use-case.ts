import type { BookFiles } from '../../../../domain/book/value-objects';
import { checkDeclaration } from '../../../../domain/check/services';
import type { CheckFindings } from '../../../../domain/check/value-objects';
import { readDeclaration } from '../../../../domain/declaration/services';
import type { ReadingDependencies } from '../read-book';
import { createReadBook } from '../read-book';

/** A unit's declaration, its `constitution.yaml` named by its unit, and the books it may list. */
interface DeclarationAndLibrary {
  readonly declaration: {
    readonly name: string;
    readonly text: string;
  };
  readonly library: readonly BookFiles[];
}

/**
 * Checks a unit's declaration: the shape of its fields, then, against the books it lists read together, the overrides
 * that do not lower their rule, the chapters and rules it names that no book holds, the chapters it leaves out though
 * one it declares requires them, the parameters set for it to clashing values or left with none, and its notes.
 */
const createCheckDeclaration =
  (ports: ReadingDependencies) =>
  (input: DeclarationAndLibrary): CheckFindings =>
    checkDeclaration(
      readDeclaration(input.declaration.name, ports.yamlReader.read(input.declaration.text)),
      input.library.map(createReadBook(ports)),
    );

export type { DeclarationAndLibrary };
export { createCheckDeclaration };
