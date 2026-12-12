// Why: sets aside spec-found-from-its-units-path:
// a proof drives the published entries over book-standard and the acceptance fixtures,
// too slow for the unit and mutation runs, so it lives in tests/proofs, which test:proofs runs.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

import { describe, expect, it } from 'bun:test';

import type {
  BookFiles,
  Finding,
  UnitFile,
  UnitFiles,
  UnvalidatedProjectAndLibrary,
  YamlValue,
} from '@droneey/constitution-model';
import {
  createListUnitFiles,
  createParseProjectAndLibrary,
  createReadBook,
  createYamlReader,
  FileBodyKind,
  FindingCode,
  InputStatus,
  TranslationStatus,
} from '@droneey/constitution-model';

import { readDeclaration } from '../../src/features/knowledge-base/domain/declaration/services';
import { UnitMarking } from '../../src/features/knowledge-base/domain/marker/services';
import { createJoinView } from '../../src/features/knowledge-base/domain/place/value-objects';
import { translateRegexPlace } from '../../src/features/knowledge-base/domain/preset/services/place-translation.service';
import { RecordId } from '../../src/features/knowledge-base/domain/record/value-objects';
import { BookId } from '../../src/features/knowledge-base/domain/shelf/value-objects';
import { FIXTURES } from './acceptance.fixtures';
import { readFiles } from './book-files.fixtures';
import { readBookReports } from './checks.fixtures';
import { readStandardUnits, STANDARD } from './standard.fixtures';

const ports = {
  yamlReader: createYamlReader(),
};

const listUnitFiles = createListUnitFiles(ports);

const parseProjectAndLibrary = createParseProjectAndLibrary(ports);

const DECLARATION = 'constitution.yaml';

const PROGRAM_PATH = '.droneey/constitution/vendor/program';

const library: readonly BookFiles[] = [
  readFiles(join(FIXTURES, 'gen')),
  readFiles(join(FIXTURES, 'gen-other')),
];

const listDeclarations = (folder: string): readonly string[] =>
  readdirSync(folder).flatMap((name) => {
    const full = join(folder, name);

    if (statSync(full).isDirectory()) {
      return listDeclarations(full);
    }

    return name === DECLARATION
      ? [
          full,
        ]
      : [];
  });

const readProject = (
  name: string,
  books: readonly BookFiles[] = library,
): UnvalidatedProjectAndLibrary => {
  const root = join(FIXTURES, 'projects', name);

  return {
    declarations: listDeclarations(root).map((path) => ({
      folder: relative(root, dirname(path)),
      library: books,
      text: readFileSync(path, 'utf8'),
    })),
    programPath: PROGRAM_PATH,
  };
};

const runProject = (project: UnvalidatedProjectAndLibrary): UnitFiles => {
  const parsed = parseProjectAndLibrary(project);

  if (parsed.status === InputStatus.Refused) {
    throw new Error(JSON.stringify(parsed.problems));
  }

  return listUnitFiles(parsed.input);
};

// Why: the golden writes a tree as plain YAML, a tagged leaf as `{tag, value}`,
// so the answer is written alike.
const writePlain = (node: YamlValue): unknown => {
  if (Array.isArray(node)) {
    return node.map(writePlain);
  }

  if (node instanceof Map) {
    return Object.fromEntries(
      node.entries().map(([key, setting]) => [
        key,
        writePlain(setting),
      ]),
    );
  }

  return typeof node === 'object' && 'tag' in node
    ? {
        tag: node.tag,
        value: writePlain(node.value),
      }
    : node;
};

const readField = (node: unknown, field: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, field) : undefined;

const readList = (node: unknown): readonly unknown[] => (Array.isArray(node) ? node : []);

// Why: the generation fixture reads one place by `!regex`, `${marker.module}`,
// as the ends of each forbidden item,
// which a key `forbidden[name=…]` writes and so is kept as a keyed item.
const listRegexLeaves = (settings: unknown): readonly unknown[] =>
  readList(readField(settings, 'forbidden')).flatMap((forbidden) => {
    const member = readField(readField(forbidden, 'value'), 'item');

    return [
      readField(readField(member, 'from'), 'path'),
      readField(readField(member, 'to'), 'path'),
    ];
  });

const writeMarker = (concept: string): string =>
  [
    '$',
    `{marker.${concept}}`,
  ].join('');

const writeFinding = (finding: Finding): readonly string[] => [
  finding.family,
  finding.code,
  finding.subject,
];

const sortFindings = (findings: readonly (readonly string[])[]): readonly string[] =>
  findings.map((finding) => finding.join('|')).sort();

const writeFile = (file: UnitFile): unknown => ({
  body:
    file.body.kind === FileBodyKind.Copy
      ? {
          copy: file.body.copy,
          kind: file.body.kind,
        }
      : {
          kind: file.body.kind,
          settings: writePlain(file.body.settings),
        },
  ...(file.format === undefined
    ? {}
    : {
        format: file.format,
      }),
  key: file.key,
});

const writeAnswer = (answer: UnitFiles): unknown =>
  answer.units.map((unit) => ({
    declined: unit.declined.map(writeFile),
    files: unit.files.map(writeFile),
    findings: sortFindings(unit.findings.map(writeFinding)),
    folder: unit.folder,
  }));

const golden: unknown = Bun.YAML.parse(
  readFileSync(join(FIXTURES, 'unit-files.expected.yaml'), 'utf8'),
);

const listGoldenKeys = (field: string): readonly string[] => {
  const held = readField(golden, field);

  return typeof held === 'object' && held !== null ? Object.keys(held) : [];
};

// Why: unit-files.expected.yaml writes a finding as {family, code, subject}.
const readGoldenFindings = (findings: unknown): readonly string[] =>
  sortFindings(
    readList(findings).map((finding) =>
      [
        'family',
        'code',
        'subject',
      ].map((field) => String(readField(finding, field))),
    ),
  );

const readGoldenUnits = (name: string): unknown =>
  readList(readField(readField(readField(golden, 'projects'), name), 'units')).map((unit) => ({
    declined: readField(unit, 'declined'),
    files: readField(unit, 'files'),
    findings: readGoldenFindings(readField(unit, 'findings')),
    folder: readField(unit, 'folder'),
  }));

const [genBook = readFiles(join(FIXTURES, 'gen')), ...otherBooks] = library;

// Why: a start names the file in the outermost or an innermost unit,
// which in a project of one unit is the unit itself,
// so with every start erased the one unit writes the same files.
const eraseStarts = (book: BookFiles): BookFiles => ({
  files: book.files.map((file) => ({
    ...file,
    text: file.text.replaceAll(/\$\{unit\.(?:top|leaf)\}\//g, ''),
  })),
  name: book.name,
});

const readBook = createReadBook(ports);

// Why: a `!regex` leaf is the one translation of its place over the unit's join,
// as the queries build it, read by the names of the book that writes it.
const translateIn = (project: UnvalidatedProjectAndLibrary, folder: string): string => {
  const declared = project.declarations.find((unit) => unit.folder === folder);
  const { record } = readDeclaration(folder, ports.yamlReader.read(declared?.text ?? ''));
  const book = BookId.read(genBook.name);

  if (record === undefined || book === undefined) {
    return '';
  }

  const marking = UnitMarking.read(record, (declared?.library ?? []).map(readBook));
  const translation = translateRegexPlace(
    writeMarker('module'),
    createJoinView(marking.join, (concept) => RecordId.qualify(concept, book)),
  );

  return translation.status === TranslationStatus.Translated ? translation.regex : '';
};

const listRegexWrites = (name: string): readonly (readonly unknown[])[] => {
  const project = readProject(name);

  // Why: a unit's declined files are written once their override is lifted,
  // so their leaves are translations too.
  return runProject(project).units.flatMap((unit) =>
    [
      ...unit.files,
      ...unit.declined,
    ].flatMap((file) =>
      file.body.kind === FileBodyKind.Copy
        ? []
        : listRegexLeaves(writePlain(file.body.settings)).map((leaf) => [
            leaf,
            translateIn(project, unit.folder),
          ]),
    ),
  );
};

const listMistranslated = (
  writes: readonly (readonly unknown[])[],
): readonly (readonly unknown[])[] => writes.filter(([leaf, translated]) => leaf !== translated);

const readStandardProject = (): UnvalidatedProjectAndLibrary => {
  const { declarations, standard } = readStandardUnits();

  return {
    declarations: declarations.map((declaration) => ({
      ...declaration,
      library: [
        standard,
      ],
    })),
    programPath: PROGRAM_PATH,
  };
};

const listUncheckedClashes = (answer: UnitFiles): readonly string[] => {
  const checked = new Set(
    readBookReports(STANDARD)
      .findings.filter(({ code }) => code === FindingCode.LeafClash)
      .map((finding) => writeFinding(finding).join('|')),
  );

  return answer.units.flatMap((unit) =>
    unit.findings
      .filter(({ code }) => code === FindingCode.LeafClash)
      .map((finding) => writeFinding(finding).join('|'))
      .filter((finding) => !checked.has(finding)),
  );
};

describe("listing a project's unit files", () => {
  it.each(listGoldenKeys('projects'))(
    'should give what unit-files.expected.yaml writes when the %s project is listed',
    (name) => {
      // Act
      const answer = runProject(readProject(name));

      // Assert
      expect(writeAnswer(answer)).toStrictEqual(readGoldenUnits(name));
    },
  );

  it.each(listGoldenKeys('books'))(
    'should give what unit-files.expected.yaml writes when the %s book is checked',
    (name) => {
      // Act
      const { findings } = readBookReports(join(FIXTURES, name));

      // Assert
      expect(sortFindings(findings.map(writeFinding))).toStrictEqual(
        readGoldenFindings(readField(readField(golden, 'books'), name)),
      );
    },
  );

  it('should give the one unit the same files when every unit start is erased from the keys', () => {
    // Arrange
    const project = readProject('one', [
      eraseStarts(genBook),
      ...otherBooks,
    ]);

    // Act
    const answer = runProject(project);

    // Assert
    expect(writeAnswer(answer)).toStrictEqual(writeAnswer(runProject(readProject('one'))));
  });

  it.each(listGoldenKeys('projects'))(
    "should write every `!regex` leaf of the %s project as the place's one translation",
    (name) => {
      // Act
      const writes = listRegexWrites(name);

      // Assert
      expect(writes.length).toBeGreaterThan(0);
      expect(listMistranslated(writes)).toStrictEqual([]);
    },
  );
});

describe('listing the standard book over its fixture declarations', () => {
  it('should give no leaf-clash the book check lacks when every unit of the standard book is listed', () => {
    // Arrange
    const project = readStandardProject();

    // Act
    const answer = runProject(project);

    // Assert
    expect(answer.units).toHaveLength(project.declarations.length);
    expect(listUncheckedClashes(answer)).toStrictEqual([]);
  }, 60_000);
});
