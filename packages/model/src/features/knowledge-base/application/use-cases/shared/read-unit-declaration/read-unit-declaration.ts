import { readDeclaration } from '../../../../domain/declaration/services';
import type { DeclarationRecord } from '../../../../domain/declaration/value-objects';
import type { DeclarationAndLibrary } from '../../queries/check-declaration';
import type { ReadingDependencies } from '../../queries/read-book';
import type { ParsedInput } from '../parse-chapters';
import { InputProblemCode } from '../parse-chapters';

/**
 * Reads a unit's declaration from its text, refusing it at the field's path where the text is no YAML the reader takes,
 * or YAML that is no map, so a query never answers a declaration it could not read as one that declares nothing.
 */
const createReadUnitDeclaration =
  (ports: ReadingDependencies) =>
  (
    path: string,
    declaration: DeclarationAndLibrary['declaration'],
  ): ParsedInput<DeclarationRecord> => {
    const decoded = ports.yamlReader.read(declaration.text);
    const { record } = readDeclaration(declaration.name, decoded);

    if (record !== undefined) {
      return {
        input: record,
        isParsed: true,
      };
    }

    return {
      isParsed: false,
      problems: [
        {
          path,
          problem: decoded.isRead
            ? InputProblemCode.DeclarationNotRecord
            : InputProblemCode.DeclarationUnreadable,
        },
      ],
    };
  };

export { createReadUnitDeclaration };
