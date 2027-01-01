import { describe, expect, it } from 'bun:test';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import {
  collectMarkedSpans,
  createMarkingTheme,
  createPlainTheme,
} from '#/__tests__/theme.fixtures';

import { Space, Tone } from '../../../theme';
import { ColumnAlign, StepStatus } from '../../constants';
import {
  formatFailure,
  formatHeading,
  formatKeyValues,
  formatNote,
  formatProgress,
  formatStep,
  formatTable,
  formatTaskList,
  formatWaiting,
} from '../text.utils';

const plain = createPlainTheme();

const lintStep = (status: StepStatus): string =>
  formatStep(plain, {
    label: 'lint',
    status,
  });

const formatPlainNote = (tone: Tone): string =>
  formatNote(plain, {
    lines: [
      'one',
      'two',
    ],
    title: 'Heads up',
    tone,
  });

describe('the text formats', () => {
  it('should write each kind of content, plain, as the golden file shows it', async () => {
    // Act
    const golden = formatGolden({
      heading: formatHeading(plain, 'Checks'),
      'a pending step': lintStep(StepStatus.Pending),
      'a running step': lintStep(StepStatus.Running),
      'a done step': lintStep(StepStatus.Done),
      'a failed step': lintStep(StepStatus.Failed),
      'a warned step': lintStep(StepStatus.Warned),
      'a skipped step': lintStep(StepStatus.Skipped),
      'a step with a detail': formatStep(plain, {
        detail: '3 files',
        label: 'format',
        status: StepStatus.Done,
      }),
      'a task list': formatTaskList(plain, [
        {
          label: 'lint',
          status: StepStatus.Done,
        },
        {
          label: 'test',
          status: StepStatus.Running,
        },
      ]),
      'the work going on': formatWaiting(plain, 'lint'),
      progress: formatProgress(plain, {
        done: 3,
        label: 'Files',
        total: 8,
      }),
      'a note of information': formatPlainNote(Tone.Info),
      'a note of warning': formatPlainNote(Tone.Warning),
      'a note of success': formatPlainNote(Tone.Success),
      'a note of error': formatPlainNote(Tone.Error),
      'a note of the accent': formatPlainNote(Tone.Accent),
      'a muted note': formatPlainNote(Tone.Muted),
      'a failure that names a next step': formatFailure(plain, {
        details: [
          'constitution.yaml: ENOENT',
        ],
        hint: 'init',
        title: 'no-project',
      }),
      'a failure that names none': formatFailure(plain, {
        details: [],
        title: 'Interrupted',
      }),
      'a table, a column of numbers to the end': formatTable(plain, {
        columns: [
          {
            key: 'block',
            title: 'Block',
          },
          {
            align: ColumnAlign.End,
            key: 'rules',
            title: 'Rules',
          },
        ],
        rows: [
          {
            block: 'typescript',
            rules: '42',
          },
          {
            block: 'ink',
            rules: '9',
          },
          {
            block: 'gap',
          },
        ],
      }),
      'keys and values': formatKeyValues(plain, [
        [
          'version',
          '0.80.0',
        ],
        [
          'blocks',
          '18',
        ],
      ]),
    });

    // Assert
    expect(golden).toBe(await readGoldenFileText(new URL('text.golden.txt', import.meta.url)));
  });
});

describe('formatTable and formatKeyValues', () => {
  it('should part what stands side by side by the gap between siblings, not by the inset', () => {
    // Arrange
    const theme = {
      ...plain,
      space: {
        ...plain.space,
        [Space.GapSm]: 3,
        [Space.InsetSm]: 1,
      },
    };

    // Act
    const written = {
      pairs: formatKeyValues(theme, [
        [
          'a',
          'b',
        ],
      ]),
      table: formatTable(theme, {
        columns: [
          {
            key: 'a',
            title: 'A',
          },
          {
            key: 'b',
            title: 'B',
          },
        ],
        rows: [],
      }),
    };

    // Assert
    expect(written).toStrictEqual({
      pairs: 'a   b',
      table: 'A   B',
    });
  });
});

describe('formatHeading', () => {
  it('should write the title in bold accent', () => {
    // Arrange
    const theme = createMarkingTheme();

    // Act
    const heading = formatHeading(theme, 'Checks');

    // Assert
    expect(collectMarkedSpans(heading)).toStrictEqual([
      [
        'strong accent',
        'Checks',
      ],
    ]);
  });
});

describe('formatKeyValues', () => {
  it('should write nothing when there is no pair', () => {
    // Arrange
    const pairs: [] = [];

    // Act
    const written = formatKeyValues(plain, pairs);

    // Assert
    expect(written).toBe('');
  });
});
