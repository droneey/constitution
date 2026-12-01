import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  createFinding,
  FindingCode,
  FindingReason,
  LawFamily,
} from '../../../finding/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { UnitFile } from '../../value-objects';
import { FileBodyKind, FileFormat, FileKeyKind, PRESETS_FOLDER } from '../../value-objects';
import {
  buildParameter,
  buildTagged,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import type { UnitFiles } from '../unit-files.service';
import { listUnitFiles } from '../unit-files.service';
import { buildFolder, buildRecord, ENTRY_FILE, library, readLibrary } from './unit-files.fixtures';

const listFixtureUnits = (): UnitFiles =>
  listUnitFiles({
    programPath: 'vendor/program',
    units: [
      {
        folder: buildFolder('sub'),
        library: readLibrary(),
        record: buildRecord([
          'ruff',
          'toml',
        ]),
      },
      {
        folder: buildFolder('gone'),
        library: [],
        record: undefined,
      },
      {
        folder: buildFolder(''),
        library,
        record: buildRecord([
          'ruff',
        ]),
      },
    ],
  });

const findFile = (answer: UnitFiles, folder: string, path: string): UnitFile | undefined =>
  answer.units.find((unit) => unit.folder === folder)?.files.find((file) => file.key.path === path);

const writeKey = (file: UnitFile): string => file.key.path;

const listDeclinedBesides = (answer: UnitFiles, path: string): readonly (readonly UnitFile[])[] =>
  answer.units.map((unit) => unit.declined.filter((file) => writeKey(file) !== path));

const findDeclined = (answer: UnitFiles, path: string): UnitFile | undefined =>
  answer.units[0]?.declined.find((file) => writeKey(file) === path);

describe('listUnitFiles', () => {
  it('should write each readable unit, by its folder, its files by path', () => {
    // Act
    const answer = listFixtureUnits();

    // Assert
    expect(
      answer.units.map((unit) => ({
        files: unit.files.map(writeKey),
        folder: unit.folder,
      })),
    ).toStrictEqual([
      {
        files: [
          `${PRESETS_FOLDER}/ruff/x.txt`,
          'clash.json',
          'core.json',
          'empty.json',
          'escaped.txt',
          'kept.txt',
          'mixed.json',
          'ruff.toml',
          'split.json',
          'tagged.json',
          'top.json',
        ],
        folder: '',
      },
      {
        files: [
          `${PRESETS_FOLDER}/ruff/x.txt`,
          'clash.json',
          'core.json',
          'empty.json',
          'escaped.txt',
          'folder.json',
          'kept.txt',
          'leaf.json',
          'mixed.json',
          'ruff.toml',
          'split.json',
          'tagged.json',
        ],
        folder: 'sub',
      },
    ]);
  });

  it('should decline, in each unit, the file only the rule turned off writes, in the order of its files', () => {
    // Act
    const answer = listFixtureUnits();

    // Assert
    expect(
      answer.units.map((unit) => ({
        declined: unit.declined.map(writeKey),
        folder: unit.folder,
      })),
    ).toStrictEqual([
      {
        declined: [
          `${PRESETS_FOLDER}/ruff/x.txt`,
          'clash.json',
          'core.json',
          'empty.json',
          'escaped.txt',
          'kept.txt',
          'mixed.json',
          'off.json',
          'ruff.toml',
          'split.json',
          'tagged.json',
          'top.json',
        ],
        folder: '',
      },
      {
        declined: [
          `${PRESETS_FOLDER}/ruff/x.txt`,
          'clash.json',
          'core.json',
          'empty.json',
          'escaped.txt',
          'folder.json',
          'kept.txt',
          'leaf.json',
          'mixed.json',
          'off.json',
          'ruff.toml',
          'split.json',
          'tagged.json',
        ],
        folder: 'sub',
      },
    ]);
  });

  it('should decline every other file as the unit writes it, and the declined file as its rule would', () => {
    // Act
    const answer = listFixtureUnits();

    // Assert
    expect(listDeclinedBesides(answer, 'off.json')).toStrictEqual(
      answer.units.map((unit) => [
        ...unit.files,
      ]),
    );
    expect(findDeclined(answer, 'off.json')).toStrictEqual({
      body: {
        kind: FileBodyKind.Settings,
        settings: buildMap({
          off: true,
        }),
      },
      format: FileFormat.Json,
      key: {
        kind: FileKeyKind.Path,
        path: 'off.json',
      },
    });
  });

  it('should merge the base under the entries, with the parameter in force, the place and its translation', () => {
    // Act
    const file = findFile(listFixtureUnits(), 'sub', 'ruff.toml');

    // Assert
    expect(file).toStrictEqual({
      body: {
        kind: FileBodyKind.Settings,
        settings: buildMap({
          line: 1,
          quote: 'double',
          toml: true,
          'max-lines': 100,
          place: '^(?:src/.*?(?:/|$))',
          src: [
            'src/**',
          ],
        }),
      },
      format: FileFormat.Toml,
      key: {
        kind: FileKeyKind.Path,
        path: 'ruff.toml',
      },
    });
  });

  it('should write at the top start in a held unit whose record no unit that holds it applies', () => {
    // Act
    const answer = listUnitFiles({
      programPath: 'vendor/program',
      units: [
        {
          folder: buildFolder('sub'),
          library: readLibrary(),
          record: buildRecord([
            'ruff',
          ]),
        },
        {
          folder: buildFolder(''),
          library,
          record: buildRecord([]),
        },
      ],
    });

    // Assert
    expect(findFile(answer, 'sub', 'top.json')?.key.path).toBe('top.json');
  });

  it('should write at the top start the members of the outermost unit, whatever they declare', () => {
    // Act
    const file = findFile(listFixtureUnits(), '', 'top.json');

    // Assert
    expect(file?.body).toStrictEqual({
      kind: FileBodyKind.Settings,
      settings: buildMap({
        ignore: [
          '/gone/**',
          '/sub/**',
        ],
      }),
    });
  });

  it.each<{
    readonly body: UnitFile['body'];
    readonly condition: string;
    readonly path: string;
  }>([
    {
      body: {
        copy: {
          book: buildBookId('std'),
          path: 'implementations/@ruff/presets/x.txt',
        },
        kind: FileBodyKind.Copy,
      },
      condition: 'when the base copies a file of its book',
      path: `${PRESETS_FOLDER}/ruff/x.txt`,
    },
    {
      body: {
        copy: {
          book: buildBookId('std'),
          path: `implementations/@ruff/_code/presets/${buildParameter('nowhere')}/x.txt`,
        },
        kind: FileBodyKind.Copy,
      },
      condition: 'when the entry copies a file whose path reads a parameter, which is never filled',
      path: 'kept.txt',
    },
    {
      body: {
        copy: {
          book: buildBookId('std'),
          path: '',
        },
        kind: FileBodyKind.Copy,
      },
      condition: 'when the entry copies a file from outside its book',
      path: 'escaped.txt',
    },
    {
      body: {
        kind: FileBodyKind.Settings,
        settings: buildTagged(
          'text',
          buildMap({
            kept: true,
          }),
        ),
      },
      condition: 'when its settings stand under a tag the program does not read',
      path: 'tagged.json',
    },
  ])('should write a whole file $condition', ({ body, path }) => {
    // Act
    const file = findFile(listFixtureUnits(), '', path);

    // Assert
    expect(file?.body).toStrictEqual(body);
  });

  it('should leave out a value whose parameter two chapters the unit declares set apart', () => {
    // Act
    const file = findFile(listFixtureUnits(), 'sub', 'folder.json');

    // Assert
    expect(file?.body).toStrictEqual({
      kind: FileBodyKind.Settings,
      settings: buildMap({}),
    });
  });

  it("should give the clashes of the merge and the place findings of the unit's joins", () => {
    // Act
    const [root] = listFixtureUnits().units;

    // Assert
    expect(root?.findings).toStrictEqual([
      createFinding(LawFamily.PresetEntries, FindingCode.LeafClash, {
        detail: [
          'r-a',
          'clash.json:style',
          `${ENTRY_FILE}#1`,
        ],
        subject: 'r-a',
      }),
      createFinding(LawFamily.PresetEntries, FindingCode.LeafClash, {
        detail: [
          'r-a',
          'twice.txt:',
          `${ENTRY_FILE}#1`,
        ],
        subject: 'r-a',
      }),
      createFinding(LawFamily.PresetEntries, FindingCode.LeafClash, {
        detail: [
          'r-a',
          'x.txt:',
          `${ENTRY_FILE}#1`,
        ],
        subject: 'r-a',
      }),
      createFinding(LawFamily.PresetEntries, FindingCode.JoinEmpty, {
        detail: [
          'nothing',
          `${ENTRY_FILE}#2`,
        ],
        subject: 'r-a',
      }),
      createFinding(LawFamily.PresetEntries, FindingCode.JoinUnwritable, {
        detail: [
          '!gen/**',
          FindingReason.Mixed,
          `${ENTRY_FILE}#2`,
        ],
        subject: 'r-a',
      }),
    ]);
  });
});
