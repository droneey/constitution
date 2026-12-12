import { readDeclaration } from '../../../../domain/declaration/services';
import type { DeclarationRecord } from '../../../../domain/declaration/value-objects';
import { YamlReadStatus } from '../../../../domain/document/value-objects';
import type { DeclarationAndLibrary } from '../../queries/check-declaration';
import type { ReadingDependencies } from '../../queries/read-book';
import type { ParsedInput } from '../parse-chapters';
import { InputProblemCode, InputStatus } from '../parse-chapters';

// Why: a text that is no YAML map is refused at the field's path,
// so a query never answers a declaration it could not read as one that declares nothing.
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
        status: InputStatus.Parsed,
      };
    }

    return {
      status: InputStatus.Refused,
      problems: [
        {
          path,
          problem:
            decoded.status === YamlReadStatus.Read
              ? InputProblemCode.DeclarationNotRecord
              : InputProblemCode.DeclarationUnreadable,
        },
      ],
    };
  };

export { createReadUnitDeclaration };
