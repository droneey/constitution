import { describe, expect, it } from 'bun:test';

import { InputProblemCode } from '../../../application/use-cases/shared/parse-chapters';
import { describeInputProblem } from '../input-problem.renderer';

// Why: this table pins the renderer's wording, once; every other spec compares a problem's path and code.
describe('describeInputProblem', () => {
  it.each<{
    readonly condition: string;
    readonly path: string;
    readonly problem: InputProblemCode;
    readonly text: string;
  }>([
    {
      condition: 'when a declaration is no map',
      path: 'declaration',
      problem: InputProblemCode.DeclarationNotRecord,
      text: 'declaration: a declaration is a map of its fields',
    },
    {
      condition: 'when a declaration is no YAML the reader takes',
      path: 'unit.declaration',
      problem: InputProblemCode.DeclarationUnreadable,
      text: 'unit.declaration: a declaration is YAML the reader takes',
    },
    {
      condition: 'when a chapter id is empty',
      path: 'reading.declared[1]',
      problem: InputProblemCode.EmptyChapterId,
      text: "reading.declared[1]: a chapter's id is never empty",
    },
    {
      condition: "when a unit's folder is not relative",
      path: 'declarations[1].folder',
      problem: InputProblemCode.FolderNotRelative,
      text: "declarations[1].folder: a unit's folder is a path from the project's root, '' for the root, never `.` or `..`",
    },
    {
      condition: 'when a folder is given twice',
      path: 'declarations[2].folder',
      problem: InputProblemCode.FolderTwice,
      text: 'declarations[2].folder: a folder holds one unit, so it is given once',
    },
    {
      condition: 'when no unit lies at the root',
      path: 'declarations',
      problem: InputProblemCode.RootUnitMissing,
      text: "declarations: the project's root is always a unit",
    },
  ])('should write the problem for a person $condition', ({ path, problem, text }) => {
    // Act
    const written = describeInputProblem({
      path,
      problem,
    });

    // Assert
    expect(written).toBe(text);
  });
});
