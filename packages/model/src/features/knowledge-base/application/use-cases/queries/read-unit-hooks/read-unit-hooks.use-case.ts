import { readHooks } from '../../../../domain/declaration/services';
import type { UnitHooks } from '../../../../domain/declaration/value-objects';
import type { DeclarationAndLibrary } from '../check-declaration';
import type { ReadingDependencies } from '../read-book';

/**
 * Reads the commands a unit's declaration runs at the program's events (`hooks`):
 * after `constitution write` writes its files, the command `presets-written` names.
 * A declaration that cannot be read, or names no such command, runs none.
 */
const createReadUnitHooks =
  (ports: ReadingDependencies) =>
  (declaration: DeclarationAndLibrary['declaration']): UnitHooks =>
    readHooks(ports.yamlReader.read(declaration.text));

export { createReadUnitHooks };
