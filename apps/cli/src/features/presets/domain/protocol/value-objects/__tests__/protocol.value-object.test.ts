import { describe, expect, it } from 'bun:test';

import { pathOf } from '../../../shared/value-objects/__tests__/project-path.fixtures';
import { Protocol } from '../protocol.value-object';
import type { Step } from '../step.value-object';
import { StepKind } from '../step.value-object';

const tempFolder = pathOf('.droneey/constitution/presets.gen/.tmp');

const generated = pathOf('.droneey/constitution/presets.gen/j/a.json');

const file = pathOf('a.json');

const extra = pathOf('.droneey/constitution/presets.gen/old.json');

const link = pathOf('.droneey/constitution/presets.gen/link');

describe('Protocol.steps', () => {
  it('should write the generated files, then the root files, then remove every extra, when every kind of change is planned', () => {
    // Act
    const steps = Protocol.steps({
      removals: [
        {
          now: '{}\n',
          path: extra,
          tempFolder,
        },
        {
          now: undefined,
          path: link,
          tempFolder,
        },
      ],
      writes: [
        {
          next: '{"g": 1}\n',
          now: '{"g": 0}\n',
          path: generated,
          tempFolder,
        },
        {
          next: '{}\n',
          now: undefined,
          path: file,
          tempFolder,
        },
      ],
    });

    // Assert
    expect(steps).toStrictEqual<readonly Step[]>([
      {
        expected: '{"g": 0}\n',
        kind: StepKind.WriteFile,
        path: generated,
        tempFolder,
        text: '{"g": 1}\n',
      },
      {
        expected: undefined,
        kind: StepKind.WriteFile,
        path: file,
        tempFolder,
        text: '{}\n',
      },
      {
        expected: '{}\n',
        kind: StepKind.RemoveFile,
        path: extra,
        tempFolder,
        text: undefined,
      },
      {
        expected: undefined,
        kind: StepKind.RemoveFile,
        path: link,
        tempFolder,
        text: undefined,
      },
    ]);
  });

  it('should plan no step when nothing changes', () => {
    // Act
    const steps = Protocol.steps({
      removals: [],
      writes: [
        {
          next: 'n\n',
          now: 'n\n',
          path: generated,
          tempFolder,
        },
        {
          next: undefined,
          now: undefined,
          path: file,
          tempFolder,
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
        tempFolder,
        text: 'b',
      },
      {
        expected: 'g',
        kind: StepKind.RemoveFile,
        path: extra,
        tempFolder,
        text: undefined,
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
