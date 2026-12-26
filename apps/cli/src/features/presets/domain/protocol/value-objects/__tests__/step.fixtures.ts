import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import type { Step } from '../step.value-object';
import { StepKind } from '../step.value-object';

const TEMPORARY_FOLDER = '.droneey/constitution/presets.gen/.tmp';

const writeStep = (path: string, expected: string | undefined, text: string): Step => ({
  expected,
  kind: StepKind.WriteFile,
  path: buildPath(path),
  temporaryFolder: buildPath(TEMPORARY_FOLDER),
  text,
});

const removeStep = (path: string, expected: string | undefined): Step => ({
  expected,
  kind: StepKind.RemoveFile,
  path: buildPath(path),
  temporaryFolder: buildPath(TEMPORARY_FOLDER),
});

export { removeStep, TEMPORARY_FOLDER, writeStep };
