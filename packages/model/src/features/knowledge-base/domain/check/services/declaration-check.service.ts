import type { ReadBook } from '../../book/value-objects';
import {
  listIdleOverrideFindings,
  listNamesFindings,
  listOffChapterFindings,
  listOverrideFindings,
  listUnmetFindings,
  readDeclaredBooks,
} from '../../declaration/services';
import type { DeclarationRecord } from '../../declaration/value-objects';
import { Declaration } from '../../declaration/value-objects';
import type { Built } from '../../document/value-objects';
import {
  listClashFindings,
  listParameterReaders,
  listUnsetFindings,
} from '../../parameter/services';
import type { CheckFindings } from '../value-objects';

const checkDeclaration = (
  read: Built<DeclarationRecord | undefined>,
  library: readonly ReadBook[],
): CheckFindings => {
  const { record } = read;

  if (record === undefined) {
    return {
      findings: read.findings,
      notes: [],
    };
  }

  const declared = readDeclaredBooks(record, library);
  const { contents } = declared;
  const declaration = Declaration.create(record);
  const readers = listParameterReaders(declared.read, contents);
  const reading = {
    declaration,
    name: record.name,
  };

  return {
    findings: [
      ...read.findings,
      ...listOverrideFindings(record, contents),
      ...declared.findings,
      ...listNamesFindings(record, contents, declared.read.context.settings),
      ...listOffChapterFindings(contents, record.name, declaration),
      ...listUnmetFindings(contents.shelf, record.name, declaration),
      ...[
        ...contents.parameters.keys(),
      ].flatMap((parameter) =>
        listClashFindings(contents, parameter, {
          ...reading,
          // Stryker disable next-line ArrayDeclaration: a parameter nothing reads has no reader of held chapters, nor has the mutant's text
          readers: readers.get(parameter) ?? [],
        }),
      ),
      ...listUnsetFindings(contents, {
        ...reading,
        // Stryker disable next-line ArrayDeclaration: listUnsetFindings reads no reader
        readers: [],
      }),
    ],
    notes: listIdleOverrideFindings(contents, record.name, declaration),
  };
};

export { checkDeclaration };
