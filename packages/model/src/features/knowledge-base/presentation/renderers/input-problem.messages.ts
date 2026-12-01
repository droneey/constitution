import { InputProblemCode } from '../../application/use-cases/shared/parse-chapters';

const problemMessages = {
  [InputProblemCode.DeclarationNotRecord]: 'a declaration is a map of its fields',
  [InputProblemCode.DeclarationUnreadable]: 'a declaration is YAML the reader takes',
  [InputProblemCode.EmptyChapterId]: "a chapter's id is never empty",
  [InputProblemCode.FolderNotRelative]:
    "a unit's folder is a path from the project's root, '' for the root, never `.` or `..`",
  [InputProblemCode.FolderTwice]: 'a folder holds one unit, so it is given once',
  [InputProblemCode.RootUnitMissing]: "the project's root is always a unit",
} satisfies Readonly<Record<InputProblemCode, string>>;

interface PlacedProblem {
  readonly path: string;
  readonly problem: string;
}

const writePlacedProblemMessage = ({ path, problem }: PlacedProblem): string =>
  `${path}: ${problem}`;

export { problemMessages, writePlacedProblemMessage };
