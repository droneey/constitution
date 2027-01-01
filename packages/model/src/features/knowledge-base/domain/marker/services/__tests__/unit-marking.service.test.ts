import { describe, expect, it } from 'bun:test';

import type { DeclarationRecord } from '../../../declaration/value-objects';
import { MarkerForm } from '../../../document/value-objects';
import { PRESETS_FOLDER } from '../../../preset/value-objects';
import type { MarkerPattern, TreeRun } from '../../value-objects';
import { FixtureOutcome } from '../../value-objects';
import type { ContentRun } from '../unit-marking.service';
import { UnitMarking } from '../unit-marking.service';
import { buildFiles, findMarker, pythonUnit, readMarking, toolUnit } from './unit-marking.fixtures';

const python = readMarking(pythonUnit);

const buildCase = (marker: string, path: string, text: string): ContentRun['cases'][number] => ({
  marker: findMarker(python, marker),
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

describe('UnitMarking.checkIsGenerated', () => {
  it("should take no file as generated that only shares the start of its name with the generator's folder", () => {
    // Act
    const isGenerated = UnitMarking.checkIsGenerated(`${PRESETS_FOLDER}.json`);

    // Assert
    expect(isGenerated).toBe(false);
  });
});

describe('UnitMarking.readContentRun', () => {
  it("should ask each applying content marker over each read file its host's place holds", () => {
    // Arrange
    const reach = {
      files: buildFiles({
        'src/a.py': '# a',
        'pyproject.toml': undefined,
        'src/b.py': 'b = 1',
      }),
      join: python.join,
      markers: python.applying,
    };

    // Act
    const run = UnitMarking.readContentRun(python.contents, reach);

    // Assert
    expect(run).toStrictEqual({
      cases: [
        buildCase('mark/code.header', 'src/a.py', '# a'),
        buildCase('mark/code.header', 'src/b.py', 'b = 1'),
      ],
      queries: [
        {
          grammars: [
            'mark/python',
          ],
          marker: 'mark/code.header',
          negatives: [],
          positives: [
            '# a',
            'b = 1',
          ],
          query: '(comment)',
        },
      ],
      reach,
    });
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
        regex: `\${parameter.nope}`,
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
