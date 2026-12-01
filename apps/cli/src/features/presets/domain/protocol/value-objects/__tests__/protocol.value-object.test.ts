import { describe, expect, it } from 'bun:test';

import { buildPath } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { Protocol } from '../protocol.value-object';
import type { Step } from '../step.value-object';
import { StepKind } from '../step.value-object';

const temporaryFolder = buildPath('.droneey/constitution/presets.gen/.tmp');

const generated = buildPath('.droneey/constitution/presets.gen/j/a.json');

const file = buildPath('a.json');

const dropped = buildPath('b.json');

const extra = buildPath('.droneey/constitution/presets.gen/old.json');

const link = buildPath('.droneey/constitution/presets.gen/link');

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
        {
          next: '{"g": 1}\n',
          now: '{"g": 0}\n',
          path: generated,
          temporaryFolder,
        },
        {
          next: '{}\n',
          now: undefined,
          path: file,
          temporaryFolder,
        },
        {
          next: undefined,
          now: '{}\n',
          path: dropped,
          temporaryFolder,
        },
      ],
    });

    // Assert
    expect(steps).toStrictEqual<readonly Step[]>([
      {
        expected: '{"g": 0}\n',
        kind: StepKind.WriteFile,
        path: generated,
        temporaryFolder,
        text: '{"g": 1}\n',
      },
      {
        expected: undefined,
        kind: StepKind.WriteFile,
        path: file,
        temporaryFolder,
        text: '{}\n',
      },
      {
        expected: '{}\n',
        kind: StepKind.RemoveFile,
        path: dropped,
        temporaryFolder,
      },
      {
        expected: '{}\n',
        kind: StepKind.RemoveFile,
        path: extra,
        temporaryFolder,
      },
      {
        expected: undefined,
        kind: StepKind.RemoveFile,
        path: link,
        temporaryFolder,
      },
    ]);
  });

  it('should plan no step when nothing changes', () => {
    // Act
    const steps = Protocol.listSteps({
      removals: [],
      writes: [
        {
          next: 'n\n',
          now: 'n\n',
          path: generated,
          temporaryFolder,
        },
        {
          next: undefined,
          now: undefined,
          path: file,
          temporaryFolder,
        },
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
      {
        expected: 'a',
        kind: StepKind.WriteFile,
        path: file,
        temporaryFolder,
        text: 'b',
      },
      {
        expected: 'g',
        kind: StepKind.RemoveFile,
        path: extra,
        temporaryFolder,
      },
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
