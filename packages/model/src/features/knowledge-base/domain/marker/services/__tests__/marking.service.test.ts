import { describe, expect, it } from 'bun:test';

import type { DeclarationRecord } from '../../../declaration/value-objects';
import { MarkerForm } from '../../../document/value-objects';
import { Level } from '../../../rule/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { TreeRun } from '../../value-objects';
import { FixtureOutcome } from '../../value-objects';
import type { BroughtRule, MarkedConcept, Marking, MarkingSubject } from '../marking.service';
import {
  findConceptsMarking,
  MarkingStatus,
  readMarkingRun,
  SubjectKind,
} from '../marking.service';
import type { UnitMarking } from '../unit-marking.service';
import { findMarker, pythonUnit, readMarking, toolUnit } from './unit-marking.fixtures';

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

const buildPath = (path: string, text: string | undefined): MarkingSubject => ({
  kind: SubjectKind.Path,
  path,
  text,
});

const commentedPath = buildPath('src/a.py', '# a');

const stopEvent: MarkingSubject = {
  chapter: ChapterId.create('tool'),
  kind: SubjectKind.Event,
  name: 'Stop',
};

const buildConcept = (concept: string, ...markers: readonly string[]): MarkedConcept => ({
  concept,
  markers,
});

const buildBrought = (rule: string, about: string, level: Level): BroughtRule => ({
  about,
  level,
  rule,
});

const commentedMarking: Marking = {
  concepts: [
    buildConcept('mark/artefact', 'mark/code.header', 'mark/code.py'),
    buildConcept('mark/code', 'mark/code.header', 'mark/code.py'),
  ],
  rules: [
    buildBrought('mark/artefact-owned', 'mark/artefact', Level.Should),
    buildBrought('mark/code-kept', 'mark/code', Level.Must),
  ],
  status: MarkingStatus.Marked,
};

describe('findConceptsMarking', () => {
  it.each<{
    readonly condition: string;
    readonly marking: Marking;
    readonly record: DeclarationRecord;
    readonly subject: MarkingSubject;
  }>([
    {
      condition: "the declaration's `exclude` holds the file",
      marking: {
        status: MarkingStatus.LeftOut,
      },
      record: pythonUnit,
      subject: buildPath('vendor/a.py', undefined),
    },
    {
      condition: "a content marker's host holds the file and its text is not given",
      marking: {
        status: MarkingStatus.TextNeeded,
      },
      record: pythonUnit,
      subject: buildPath('pyproject.toml', undefined),
    },
    {
      condition: 'a glob and a tree-sitter marker mark the file, a genus taking its kind',
      marking: commentedMarking,
      record: pythonUnit,
      subject: commentedPath,
    },
    {
      condition: "a regex marks a manifest's text, a part marked by its own marker alone",
      marking: {
        concepts: [
          buildConcept('mark/artefact', 'mark/dependency.py', 'mark/manifest.py'),
          buildConcept('mark/dependency', 'mark/dependency.py'),
          buildConcept('mark/manifest', 'mark/manifest.py'),
        ],
        rules: [
          buildBrought('mark/artefact-owned', 'mark/artefact', Level.Should),
          buildBrought('mark/dependency-pinned', 'mark/dependency', Level.Should),
        ],
        status: MarkingStatus.Marked,
      },
      record: pythonUnit,
      subject: buildPath('pyproject.toml', 'dep = 1'),
    },
    {
      condition: 'only a marker that names no concept marks the file',
      marking: {
        concepts: [],
        rules: [],
        status: MarkingStatus.Marked,
      },
      record: pythonUnit,
      subject: buildPath('notes.txt', undefined),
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
    const stop = findMarker(unit, 'mark/stop.tool');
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
            chapter: ChapterId.create('python'),
          },
        },
        ...unit.applying,
      ],
    };

    // Act
    const answer = findConceptsMarking(marking, readMarkingRun(marking, stopEvent), trees);

    // Assert
    expect(answer).toStrictEqual({
      concepts: [
        buildConcept('mark/stop', 'mark/stop.tool'),
      ],
      rules: [
        buildBrought('mark/stop-checked', 'mark/stop', Level.Must),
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
    const answer = findConceptsMarking(marking, readMarkingRun(marking, commentedPath), trees);

    // Assert
    expect(answer).toStrictEqual(commentedMarking);
  });
});

describe('readMarkingRun', () => {
  it('should read no file when the subject is an event', () => {
    // Act
    const run = readMarkingRun(readMarking(toolUnit), stopEvent);

    // Assert
    expect(run.reach.files).toStrictEqual([]);
  });

  it("should ask the queries of the file's text when a tree-sitter marker's host holds it", () => {
    // Act
    const { queries } = readMarkingRun(readMarking(pythonUnit), commentedPath);

    // Assert
    expect(queries.map((query) => query.positives)).toStrictEqual([
      [
        '# a',
      ],
    ]);
  });
});
