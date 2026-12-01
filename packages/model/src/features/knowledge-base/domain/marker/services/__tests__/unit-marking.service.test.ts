import { describe, expect, it } from 'bun:test';

import type { DeclarationRecord } from '../../../declaration/value-objects';
import { MarkerForm, writeVariable } from '../../../document/value-objects';
import { PRESETS_FOLDER } from '../../../preset/value-objects';
import { requireDefined } from '../../../shared/utils';
import type { MarkerPattern, TreeRun } from '../../value-objects';
import { FixtureOutcome } from '../../value-objects';
import type { ContentRun } from '../unit-marking.service';
import { UnitMarking } from '../unit-marking.service';
import { pythonUnit, readMarking, toolUnit } from './unit-marking.fixtures';

const python = readMarking(pythonUnit);

const buildCase = (marker: string, path: string, text: string): ContentRun['cases'][number] => ({
  marker: requireDefined(
    python.markers.find(({ id }) => id === marker),
    'a fixture marker is in the book',
  ),
  path,
  text,
});

describe('UnitMarking.read', () => {
  it.each<{
    readonly applying: readonly string[];
    readonly condition: string;
    readonly record: DeclarationRecord;
  }>([
    {
      applying: [
        'mark/code.py',
        'mark/manifest.py',
        'mark/orphan.txt',
        'mark/dependency.py',
        'mark/code.header',
      ],
      condition: "the unit declares python and lists the book's slice",
      record: pythonUnit,
    },
    {
      applying: [
        'mark/stop.tool',
        'mark/dependency.tool',
        'mark/code.py',
        'mark/manifest.py',
        'mark/orphan.txt',
        'mark/dependency.py',
        'mark/code.header',
      ],
      condition: 'the unit declares the tool beside python',
      record: toolUnit,
    },
  ])('should apply the markers $applying when $condition', ({ applying, record }) => {
    // Act
    const marking = readMarking(record);

    // Assert
    expect(marking.applying.map(({ id }) => id)).toStrictEqual([
      ...applying,
    ]);
  });
});

describe('UnitMarking.checkIsExcluded', () => {
  it.each<{
    readonly condition: string;
    readonly isExcluded: boolean;
    readonly path: string;
  }>([
    {
      condition: 'the declaration names its folder in `exclude`',
      isExcluded: true,
      path: 'vendor/a.py',
    },
    {
      condition: 'no `exclude` glob holds it',
      isExcluded: false,
      path: 'src/a.py',
    },
  ])('should answer $isExcluded for $path when $condition', ({ isExcluded, path }) => {
    // Act
    const answer = UnitMarking.checkIsExcluded(python, path);

    // Assert
    expect(answer).toBe(isExcluded);
  });
});

describe('UnitMarking.checkIsGenerated', () => {
  it.each<{
    readonly condition: string;
    readonly isGenerated: boolean;
    readonly path: string;
  }>([
    {
      condition: 'it lies in the folder the generator writes',
      isGenerated: true,
      path: `${PRESETS_FOLDER}/tool/a.json`,
    },
    {
      condition: "it only shares the start of its name with the generator's folder",
      isGenerated: false,
      path: `${PRESETS_FOLDER}.json`,
    },
    {
      condition: 'it lies elsewhere',
      isGenerated: false,
      path: 'src/a.py',
    },
  ])('should answer $isGenerated for $path when $condition', ({ isGenerated, path }) => {
    // Act
    const answer = UnitMarking.checkIsGenerated(path);

    // Assert
    expect(answer).toBe(isGenerated);
  });
});

const reach = {
  join: python.join,
  markers: python.applying,
};

describe('UnitMarking.readContentRun', () => {
  it("should pair each read file with each applying content marker whose host's place holds it", () => {
    // Act
    const run = UnitMarking.readContentRun(python.contents, {
      ...reach,
      files: [
        {
          path: 'src/a.py',
          text: '# a',
        },
        {
          path: 'pyproject.toml',
          text: undefined,
        },
        {
          path: 'src/b.py',
          text: 'b = 1',
        },
      ],
    });

    // Assert
    expect(run.cases).toStrictEqual([
      buildCase('mark/code.header', 'src/a.py', '# a'),
      buildCase('mark/code.header', 'src/b.py', 'b = 1'),
    ]);
  });

  it("should ask each tree-sitter marker's query over its cases' texts", () => {
    // Act
    const run = UnitMarking.readContentRun(python.contents, {
      ...reach,
      files: [
        {
          path: 'src/a.py',
          text: '# a',
        },
        {
          path: 'src/b.py',
          text: 'b = 1',
        },
      ],
    });

    // Assert
    expect(run.queries).toStrictEqual([
      {
        grammars: [
          'python',
        ],
        marker: 'mark/code.header',
        negatives: [],
        positives: [
          '# a',
          'b = 1',
        ],
        query: '(comment)',
      },
    ]);
  });
});

describe('UnitMarking.listTextsNeeded', () => {
  it("should list each unread file an applying content marker's host holds", () => {
    // Act
    const needed = UnitMarking.listTextsNeeded({
      ...reach,
      files: [
        {
          path: 'pyproject.toml',
          text: undefined,
        },
        {
          path: 'README.md',
          text: undefined,
        },
        {
          path: 'src/a.py',
          text: '# a',
        },
      ],
    });

    // Assert
    expect(needed).toStrictEqual([
      'pyproject.toml',
    ]);
  });
});

describe('UnitMarking.listMarkedCases', () => {
  it('should keep each case its regex marks or its tree run marks at its index', () => {
    // Arrange
    const trees = new Map<string, TreeRun>([
      [
        'mark/code.header',
        {
          missingGrammars: [],
          negatives: [],
          positives: [
            FixtureOutcome.Unmarked,
            FixtureOutcome.Marked,
          ],
        },
      ],
    ]);

    // Act
    const marked = UnitMarking.listMarkedCases(
      python.contents,
      [
        buildCase('mark/code.header', 'src/b.py', 'b = 1'),
        buildCase('mark/dependency.py', 'pyproject.toml', 'dep = 1'),
        buildCase('mark/dependency.py', 'setup.toml', 'name = 1'),
        buildCase('mark/code.header', 'src/a.py', '# a'),
      ],
      trees,
    );

    // Assert
    expect(marked).toStrictEqual([
      buildCase('mark/dependency.py', 'pyproject.toml', 'dep = 1'),
      buildCase('mark/code.header', 'src/a.py', '# a'),
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly pattern: MarkerPattern | undefined;
  }>([
    {
      condition: 'its regex reads a parameter of no value',
      pattern: {
        form: MarkerForm.Regex,
        regex: writeVariable('parameter.nope'),
      },
    },
    {
      condition: 'its marker has no pattern',
      pattern: undefined,
    },
  ])('should keep no case when $condition', ({ pattern }) => {
    // Arrange
    const read = buildCase('mark/dependency.py', 'pyproject.toml', 'dep = 1');

    // Act
    const marked = UnitMarking.listMarkedCases(
      python.contents,
      [
        {
          ...read,
          marker: {
            ...read.marker,
            pattern,
          },
        },
      ],
      new Map(),
    );

    // Assert
    expect(marked).toStrictEqual([]);
  });
});
