import { describe, expect, it } from 'bun:test';

import type { ProjectPath } from '../../../shared/value-objects';
import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import type { FileChange } from '../protocol.value-object';
import { Protocol } from '../protocol.value-object';
import type { Step } from '../step.value-object';
import { StepKind } from '../step.value-object';

const temporaryFolder = buildPath('.droneey/constitution/presets.gen/.tmp');

const generated = buildPath('.droneey/constitution/presets.gen/j/a.json');

const file = buildPath('a.json');

const dropped = buildPath('b.json');

const extra = buildPath('.droneey/constitution/presets.gen/old.json');

const link = buildPath('.droneey/constitution/presets.gen/link');

const plan = (
  path: ProjectPath,
  now: string | undefined,
  next: string | undefined,
): FileChange => ({
  next,
  now,
  path,
  temporaryFolder,
});

const write = (path: ProjectPath, expected: string | undefined, text: string): Step => ({
  expected,
  kind: StepKind.WriteFile,
  path,
  temporaryFolder,
  text,
});

const remove = (path: ProjectPath, expected: string | undefined): Step => ({
  expected,
  kind: StepKind.RemoveFile,
  path,
  temporaryFolder,
});

describe('Protocol.listSteps', () => {
  it('should write the generated files, then the root files, removing a dropped one, then remove every extra, when every kind of change is planned', () => {
    // Act
    const steps = Protocol.listSteps({
      removals: [
        {
          now: '{}\n',
          path: extra,
          temporaryFolder,
        },
        {
          now: undefined,
          path: link,
          temporaryFolder,
        },
      ],
      writes: [
        plan(generated, '{"g": 0}\n', '{"g": 1}\n'),
        plan(file, undefined, '{}\n'),
        plan(dropped, '{}\n', undefined),
      ],
    });

    // Assert
    expect(steps).toStrictEqual([
      write(generated, '{"g": 0}\n', '{"g": 1}\n'),
      write(file, undefined, '{}\n'),
      remove(dropped, '{}\n'),
      remove(extra, '{}\n'),
      remove(link, undefined),
    ]);
  });

  it('should plan no step when nothing changes', () => {
    // Act
    const steps = Protocol.listSteps({
      removals: [],
      writes: [
        plan(generated, 'n\n', 'n\n'),
        plan(file, undefined, undefined),
      ],
    });

    // Assert
    expect(steps).toStrictEqual([]);
  });
});

describe('Protocol.summarize', () => {
  it('should list a written file as written and a removed one as removed when a run is summed up', () => {
    // Act
    const summary = Protocol.summarize([
      write(file, 'a', 'b'),
      remove(extra, 'g'),
    ]);

    // Assert
    expect(summary).toStrictEqual({
      removed: [
        extra,
      ],
      written: [
        file,
      ],
    });
  });
});
