import { listBinding, readDeclaration } from '../../../../domain/declaration/services';
import { Binding } from '../../../../domain/declaration/value-objects';
import type { DeclarationAndLibrary } from '../check-declaration';
import type { ReadingDependencies } from '../read-book';
import { createReadBook } from '../read-book';

/**
 * Lists what binds in a unit: the rules its declaration binds and at which level,
 * their `tightens` links, and its strictest ordered values. A declaration that gives no record binds nothing.
 */
const createListBoundRules =
  (ports: ReadingDependencies) =>
  (input: DeclarationAndLibrary): Binding => {
    const { record } = readDeclaration(
      input.declaration.name,
      ports.yamlReader.read(input.declaration.text),
    );

    return record === undefined
      ? Binding.none
      : listBinding(record, input.library.map(createReadBook(ports)));
  };

export { createListBoundRules };
