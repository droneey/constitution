import { describe, expect, it } from 'bun:test';

import type { DeclarationRecord } from '../../../declaration/value-objects';
import { MarkerForm } from '../../../document/value-objects';
import { Level } from '../../../rule/value-objects';
import { requireDefined } from '../../../shared/utils';
import { ChapterId } from '../../../shelf/value-objects';
import type { TreeRun } from '../../value-objects';
import { FixtureOutcome } from '../../value-objects';
import type { Marking, MarkingSubject } from '../marking.service';
import {
  findConceptsMarking,
  MarkingStatus,
  readMarkingRun,
  SubjectKind,
} from '../marking.service';
import type { UnitMarking } from '../unit-marking.service';
import { pythonUnit, readMarking, toolUnit } from './unit-marking.fixtures';

const COMMENTED = '# a';

const trees = new Map<string, TreeRun>([
  [
    'mark/code.header',
    {
      missingGrammars: [],
      negatives: [],
      positives: [
        FixtureOutcome.Marked,
      ],
    },
  ],
]);

const pathOf = (path: string, text: string | undefined): MarkingSubject => ({
  kind: SubjectKind.Path,
  path,
  text,
});

describe('findConceptsMarking', () => {
  it.each<{
    readonly condition: string;
    readonly marking: Marking;
    readonly record: DeclarationRecord;
    readonly subject: MarkingSubject;
  }>([
    {
      condition: "the declaration's `data` holds the file",
      marking: {
        status: MarkingStatus.LeftOut,
      },
      record: pythonUnit,
      subject: pathOf('vendor/a.py', undefined),
    },
    {
      condition: "a content marker's host holds the file and its text is not given",
      marking: {
        status: MarkingStatus.TextNeeded,
      },
      record: pythonUnit,
      subject: pathOf('pyproject.toml', undefined),
    },
    {
      condition: 'a glob and a tree-sitter marker mark the file, a genus taking its kind',
      marking: {
        concepts: [
          {
            concept: 'mark/artefact',
            markers: [
              'mark/code.header',
              'mark/code.py',
            ],
          },
          {
            concept: 'mark/code',
            markers: [
              'mark/code.header',
              'mark/code.py',
            ],
          },
        ],
        rules: [
          {
            about: 'mark/artefact',
            level: Level.Should,
            rule: 'mark/artefact-owned',
          },
          {
            about: 'mark/code',
            level: Level.Must,
            rule: 'mark/code-kept',
          },
        ],
        status: MarkingStatus.Marked,
      },
      record: pythonUnit,
      subject: pathOf('src/a.py', COMMENTED),
    },
    {
      condition: "a regex marks a manifest's text, a part marked by its own marker alone",
      marking: {
        concepts: [
          {
            concept: 'mark/artefact',
            markers: [
              'mark/dependency.py',
              'mark/manifest.py',
            ],
          },
          {
            concept: 'mark/dependency',
            markers: [
              'mark/dependency.py',
            ],
          },
          {
            concept: 'mark/manifest',
            markers: [
              'mark/manifest.py',
            ],
          },
        ],
        rules: [
          {
            about: 'mark/artefact',
            level: Level.Should,
            rule: 'mark/artefact-owned',
          },
          {
            about: 'mark/dependency',
            level: Level.Should,
            rule: 'mark/dependency-pinned',
          },
        ],
        status: MarkingStatus.Marked,
      },
      record: pythonUnit,
      subject: pathOf('pyproject.toml', 'dep = 1'),
    },
    {
      condition: "an event marker of the tool's chapter names the event",
      marking: {
        concepts: [
          {
            concept: 'mark/stop',
            markers: [
              'mark/stop.tool',
            ],
          },
        ],
        rules: [
          {
            about: 'mark/stop',
            level: Level.Must,
            rule: 'mark/stop-checked',
          },
        ],
        status: MarkingStatus.Marked,
      },
      record: toolUnit,
      subject: {
        chapter: ChapterId.of('tool'),
        kind: SubjectKind.Event,
        name: 'Stop',
      },
    },
    {
      condition: 'only a marker that names no concept marks the file',
      marking: {
        concepts: [],
        rules: [],
        status: MarkingStatus.Marked,
      },
      record: pythonUnit,
      subject: pathOf('notes.txt', undefined),
    },
  ])('should answer $marking.status when $condition', ({ marking, record, subject }) => {
    // Arrange
    const unit = readMarking(record);

    // Act
    const answer = findConceptsMarking(unit, readMarkingRun(unit, subject), trees);

    // Assert
    expect(answer).toStrictEqual(marking);
  });

  it("should mark an event by the tool's marker of its name alone when markers of another name, chapter or no form apply", () => {
    // Arrange
    const unit = readMarking(toolUnit);
    const stop = requireDefined(
      unit.applying.find(({ id }) => id === 'mark/stop.tool'),
      'a fixture marker is in the book',
    );
    const marking: UnitMarking = {
      ...unit,
      applying: [
        {
          ...stop,
          id: 'mark/stop.unformed',
          pattern: undefined,
        },
        {
          ...stop,
          id: 'mark/start.tool',
          pattern: {
            form: MarkerForm.Event,
            name: 'Start',
          },
        },
        {
          ...stop,
          id: 'mark/stop.python',
          place: {
            ...stop.place,
            chapter: ChapterId.of('python'),
          },
        },
        ...unit.applying,
      ],
    };
    const subject: MarkingSubject = {
      chapter: ChapterId.of('tool'),
      kind: SubjectKind.Event,
      name: 'Stop',
    };

    // Act
    const answer = findConceptsMarking(marking, readMarkingRun(marking, subject), trees);

    // Assert
    expect(answer).toStrictEqual({
      concepts: [
        {
          concept: 'mark/stop',
          markers: [
            'mark/stop.tool',
          ],
        },
      ],
      rules: [
        {
          about: 'mark/stop',
          level: Level.Must,
          rule: 'mark/stop-checked',
        },
      ],
      status: MarkingStatus.Marked,
    });
  });

  it('should list the rules the marked concepts bring in code-point order when the contents list them out of order', () => {
    // Arrange
    const unit = readMarking(pythonUnit);
    const marking: UnitMarking = {
      ...unit,
      contents: {
        ...unit.contents,
        rules: new Map(
          [
            ...unit.contents.rules,
          ].reverse(),
        ),
      },
    };

    // Act
    const answer = findConceptsMarking(
      marking,
      readMarkingRun(marking, pathOf('src/a.py', COMMENTED)),
      trees,
    );

    // Assert
    expect(answer).toStrictEqual({
      concepts: [
        {
          concept: 'mark/artefact',
          markers: [
            'mark/code.header',
            'mark/code.py',
          ],
        },
        {
          concept: 'mark/code',
          markers: [
            'mark/code.header',
            'mark/code.py',
          ],
        },
      ],
      rules: [
        {
          about: 'mark/artefact',
          level: Level.Should,
          rule: 'mark/artefact-owned',
        },
        {
          about: 'mark/code',
          level: Level.Must,
          rule: 'mark/code-kept',
        },
      ],
      status: MarkingStatus.Marked,
    });
  });
});

describe('readMarkingRun', () => {
  it('should read no file when the subject is an event', () => {
    // Act
    const run = readMarkingRun(readMarking(toolUnit), {
      chapter: ChapterId.of('tool'),
      kind: SubjectKind.Event,
      name: 'Stop',
    });

    // Assert
    expect(run.reach.files).toStrictEqual([]);
  });

  it.each<{
    readonly condition: string;
    readonly positives: readonly (readonly string[])[];
    readonly subject: MarkingSubject;
  }>([
    {
      condition: "a tree-sitter marker's host holds the file",
      positives: [
        [
          COMMENTED,
        ],
      ],
      subject: pathOf('src/a.py', COMMENTED),
    },
    {
      condition: 'the subject is an event',
      positives: [],
      subject: {
        chapter: ChapterId.of('tool'),
        kind: SubjectKind.Event,
        name: 'Stop',
      },
    },
  ])("should ask the queries of the subject's texts when $condition", ({ positives, subject }) => {
    // Act
    const { queries } = readMarkingRun(readMarking(pythonUnit), subject);

    // Assert
    expect(queries.map((query) => query.positives)).toStrictEqual([
      ...positives,
    ]);
  });
});
