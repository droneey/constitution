import type { Inspection } from '../../generation/value-objects';
import { PathKind } from '../../generation/value-objects';
import { ProjectPath, Refusal, RefusalCode } from '../../shared/value-objects';
import { DECLARATION } from './declaration-files.value-object';

// Why: the format asks for every key, `[]` where empty,
// and the standard book's rules on code hold for any project, whatever chapters it adds.
const FIRST_TEXT = `# The books, slices and chapters this project follows.
# List its chapters under \`chapters\`, such as typescript or bun, then run \`constitution write\`.
# https://github.com/droneey/constitution/blob/main/docs/guides/declare-the-books.md
books:
  - book-standard:code
chapters: []
exclude: []
overrides: []
`;

const path = ProjectPath.require(DECLARATION);

const refuseTaken = ({ kind }: Pick<Inspection, 'kind'>): Refusal | undefined =>
  kind === PathKind.Absent
    ? undefined
    : Refusal.create(
        kind === PathKind.File ? RefusalCode.AlreadyDeclared : RefusalCode.RootFileUnreadable,
        [
          path,
        ],
      );

const FirstDeclaration = {
  path,
  refuseTaken,
  text: FIRST_TEXT,
};

export { FirstDeclaration };
