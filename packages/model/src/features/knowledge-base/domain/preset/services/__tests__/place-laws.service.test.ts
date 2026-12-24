import { describe, expect, it } from 'bun:test';

import { buildYamlFile } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import { createJoin } from '../../../place/value-objects';
import { join as placeJoin } from '../../../place/value-objects/__tests__/join.fixtures';
import { SpliceForm } from '../../value-objects';
import type { SplitWrite } from '../place-laws.service';
import { listPlaceFindings, listSplitFindings } from '../place-laws.service';
import { buildEntryFinding, buildPresetBook, buildRuleEntry } from './preset-laws.fixtures';

const FILE_A = 'core/_code/presets/tool.yaml#r-a';

const FILE_B = 'core/_code/presets/tool.yaml#r-b';

const book = buildPresetBook({
  'core/_code/markers.yaml': buildYamlFile(`
    - { id: pkg.path, concept: pkg, glob: [packages/*/], pos: [], neg: [] }
    - { id: module.path, concept: module, glob: ["**/*.ts"], pos: [packages/a/x.ts, x.ts], neg: [] }
    - id: deep-module.path
      concept: deep-module
      glob: ["**/*.py"]
      pos: [packages/a/x.py, packages/a/sub/y.py]
      neg: [top.py]
    - { id: mixed.path, concept: mixed, glob: [x/, y.ts], pos: [], neg: [] }
    - { id: unranked.path, concept: unranked, glob: [a/*/, b/*/c/], pos: [], neg: [] }
    - { id: negged.path, concept: negged, glob: [src/**, "!src/gen/**"], pos: [], neg: [] }
    - { id: twice.one, concept: twice, glob: [a/**, "!a/b/**"], pos: [], neg: [] }
    - { id: twice.two, concept: twice, glob: [c/**, "!c/d/**"], pos: [], neg: [] }
    - { id: inexact.path, concept: inexact, glob: [src/**, "\${marker.negged}"], pos: [], neg: [] }
    - { id: pack.path, concept: pack, glob: [packs/*/], pos: [packs/b/c/z.txt], neg: [] }
    - { id: unit.path, concept: unit, glob: ["**/*.u"], pos: [packs/a/x.u], neg: [packs/a/sub/y.u] }
    - { id: lone.path, concept: lone, glob: ["**/*.l"], pos: [packs/a/x.l], neg: [] }
    - { id: outer.path, concept: outer, glob: ["**/*.o"], pos: [packs/a/sub/y.o], neg: [] }
    - { id: stray.path, concept: stray, glob: [nothing/], pos: [packs/b/c/w.l], neg: [] }
  `),
  'core/_code/vocabulary.yaml': buildVocabulary(`
    concepts:
      - { id: pkg, kind-of: artefact }
      - { id: module, kind-of: artefact }
      - { id: deep-module, kind-of: artefact }
      - { id: empty-c, kind-of: artefact }
      - { id: mixed, kind-of: artefact }
      - { id: unranked, kind-of: artefact }
      - { id: negged, kind-of: artefact }
      - { id: twice, kind-of: artefact }
      - { id: inexact, kind-of: artefact }
      - { id: pack, kind-of: artefact }
      - { id: unit, kind-of: artefact }
      - { id: lone, kind-of: artefact }
      - { id: outer, kind-of: artefact }
      - { id: stray, kind-of: artefact }
  `),
});

const buildFound = (code: FindingCode, ...detail: readonly string[]): Finding =>
  buildEntryFinding(code, 'r-a', ...detail, FILE_A);

const buildSplit = (name: string, reason: FindingReason): Finding =>
  buildFound(FindingCode.JoinUnwritable, name, reason);

describe('listPlaceFindings', () => {
  it.each<{
    readonly condition: string;
    readonly files: string;
    readonly found: readonly Finding[];
  }>([
    {
      condition: 'it writes places that join nothing and a part never tested inside its instance',
      files: `
        a.json:
          e: !regex \${marker.empty-c}
          p: !regex \${marker.pkg}/\${marker.module}
          q: !regex \${marker.pkg}/\${marker.deep-module}
          c: !regex \${marker.module}/\${marker.pkg}
          n: plain
      `,
      found: [
        buildFound(FindingCode.JoinEmpty, 'empty-c'),
        buildFound(FindingCode.PartInInstanceUntested, 'pkg', 'module'),
        buildFound(FindingCode.JoinEmpty, 'module/pkg'),
      ],
    },
    {
      condition:
        'it writes module names of a place, one that holds a `!` and no split law judging them beside paths',
      files: `a.json: { sources: ["\${marker.deep-module.module}", "\${marker.negged.module}"] }`,
      found: [
        buildFound(FindingCode.JoinUnwritable, 'negged', SpliceForm.Module),
      ],
    },
    {
      condition: 'it writes instances read of concepts that have none, are mixed or are unranked',
      files: `
        a.json:
          f: !regex \${marker.empty-c}
          g: !regex \${marker.pkg}
          h: !regex \${marker.mixed}
          i: !regex \${marker.unranked}
          l: !regex \${marker.pkg}/\${marker.deep-module}
          v: [^$1]
      `,
      found: [
        buildFound(FindingCode.JoinEmpty, 'empty-c'),
        buildFound(FindingCode.BackreferenceWithoutInstance, 'mixed'),
        buildFound(FindingCode.JoinUnwritable, 'unranked', FindingReason.Instance),
      ],
    },
    {
      condition: 'it writes a backreference where no place captures an instance',
      files: `
        a.json:
          k: !regex \${marker.module}
          n: 3
          t: plain
          v: [$1/x]
      `,
      found: [
        buildFound(FindingCode.BackreferenceWithoutInstance, FindingReason.NoInstance),
      ],
    },
    {
      condition:
        'it writes splices that join nothing or that no flat list writes, beside a key that writes one',
      files: `
        \${marker.module}: {}
        \${marker.negged}/x:
          - "!\${marker.negged}"
          - \${marker.negged}
          - \${marker.twice}
          - \${marker.inexact}
          - \${marker.empty-c}
      `,
      found: [
        buildFound(FindingCode.JoinUnwritable, 'negged', 'key'),
        buildFound(FindingCode.JoinUnwritable, 'negged', 'negated'),
        buildFound(FindingCode.JoinUnwritable, 'twice', 'plain'),
        buildFound(FindingCode.JoinUnwritable, 'inexact', 'plain'),
        buildFound(FindingCode.JoinEmpty, 'empty-c'),
      ],
    },
    {
      condition:
        'it writes a part tested inside and outside its instance, a fixture it must not mark among them',
      files: `a.json: { u: !regex "\${marker.pack}/\${marker.unit}" }`,
      found: [],
    },
    {
      condition:
        "it writes parts tested only inside or only outside their instance, whatever another marker's fixtures hold",
      files: `
        a.json:
          l: !regex \${marker.pack}/\${marker.lone}
          o: !regex \${marker.pack}/\${marker.outer}
      `,
      found: [
        buildFound(FindingCode.PartInInstanceUntested, 'pack', 'lone'),
        buildFound(FindingCode.PartInInstanceUntested, 'pack', 'outer'),
      ],
    },
    {
      condition: 'it writes a backreference and no place',
      files: 'a.json: { v: [$1/x] }',
      found: [],
    },
    {
      condition: "it captures an instance by a part's whole, which is mixed",
      files: `a.json: { m: !regex "\${marker.mixed}/\${marker.module}", v: [$1/x] }`,
      found: [
        buildFound(FindingCode.PartInInstanceUntested, 'mixed', 'module'),
      ],
    },
    {
      condition: 'it splits places into two lists of a map',
      files: `
        a.yml:
          ok:
            files: ["\${marker.negged.include}", 3]
            ignores: ["\${marker.negged.exclude}", "\${marker.module}"]
          leak:
            files: ["\${marker.twice.include}"]
            ignores: ["\${marker.twice.exclude}"]
          pair:
            files: ["\${marker.negged.include}", "\${marker.module.include}", "\${marker.negged.include}"]
            ignores: ["\${marker.negged.exclude}"]
          beside-place:
            files: ["\${marker.negged.include}", "\${marker.module}"]
            ignores: ["\${marker.negged.exclude}"]
          beside-glob:
            files: ["\${marker.negged.include}", lib/**]
            ignores: ["\${marker.negged.exclude}"]
          half:
            files: ["\${marker.negged.include}"]
          exclude-alone:
            ignores: ["\${marker.negged.exclude}"]
          free:
            files: ["\${marker.module.include}"]
          mixed:
            files: ["\${marker.negged.include}", "!keep/**"]
            ignores: ["\${marker.negged.exclude}", "\${marker.negged}", "!\${marker.module}"]
          stray-exclude:
            files: ["\${marker.negged.include}", "\${marker.twice.exclude}"]
            ignores: ["\${marker.negged.exclude}"]
          free-beside:
            files: ["\${marker.module.include}", lib/**]
          both-and-more:
            files: ["\${marker.negged.include}", "\${marker.negged.exclude}"]
            ignores: ["\${marker.negged.include}"]
          one-half:
            files: ["\${marker.negged.include}", "\${marker.twice.include}"]
            ignores: ["\${marker.negged.exclude}"]
        lines: ["\${marker.negged.include}", "\${marker.negged.exclude}"]
        lines-include: ["\${marker.negged.include}"]
      `,
      found: [
        buildSplit('twice', FindingReason.Leak),
        buildSplit('negged, module', FindingReason.Leak),
        buildSplit('negged', FindingReason.Leak),
        buildSplit('negged', FindingReason.Leak),
        buildSplit('negged', FindingReason.Partial),
        buildSplit('negged', FindingReason.Partial),
        buildSplit('!keep/**', FindingReason.Mixed),
        buildSplit(`\${marker.negged}`, FindingReason.Mixed),
        buildSplit(`!\${marker.module}`, FindingReason.Mixed),
        buildSplit('twice', FindingReason.Partial),
        buildSplit('negged', FindingReason.Partial),
        buildSplit('negged, twice', FindingReason.Leak),
        buildSplit('twice', FindingReason.Partial),
        buildSplit('negged', FindingReason.Partial),
        buildSplit('negged', FindingReason.Partial),
      ],
    },
  ])('should find what an entry breaks when $condition', ({ files, found }) => {
    // Arrange
    const entries = [
      buildRuleEntry('r-a', files),
    ];

    // Act
    const findings = listPlaceFindings(book, entries, undefined);

    // Assert
    expect(findings).toStrictEqual(found);
  });

  it("should read each entry's places in the join it is given, as a unit's declared chapters give it", () => {
    // Arrange
    const join = createJoin({
      kindsOf: (concept) =>
        new Set([
          concept,
        ]),
      markers: new Map(),
      scope: new Set(),
    });

    // Act
    const findings = listPlaceFindings(
      book,
      [
        buildRuleEntry('r-a', `a.json: ["\${marker.module}"]`),
      ],
      {
        join,
        markers: [],
      },
    );

    // Assert
    expect(findings).toStrictEqual([
      buildFound(FindingCode.JoinEmpty, 'module'),
    ]);
  });

  it('should leave a split to the unit, which judges it after merge', () => {
    // Act
    const findings = listPlaceFindings(
      book,
      [
        buildRuleEntry('r-a', `sg.yml: { files: ["\${marker.area.include}"] }`),
      ],
      {
        join: placeJoin,
        markers: [],
      },
    );

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

describe('listSplitFindings', () => {
  it('should judge a map once over every write that writes it, each finding on the entry that writes its item', () => {
    // Arrange
    const buildWrite = (rule: string, file: string, files: string): SplitWrite => ({
      file,
      files: readYamlMap(files),
      join: placeJoin,
      rule,
    });

    // Act
    const findings = listSplitFindings([
      buildWrite('r-a', FILE_A, `sg.yml: { files: ["\${marker.area.include}"] }`),
      buildWrite(
        'r-b',
        FILE_B,
        `sg.yml: { files: [lib/**], ignores: ["\${marker.area.exclude}", "!x/**"] }`,
      ),
    ]);

    // Assert
    expect(findings).toStrictEqual([
      buildSplit('area', FindingReason.Leak),
      buildEntryFinding(FindingCode.JoinUnwritable, 'r-b', '!x/**', FindingReason.Mixed, FILE_B),
    ]);
  });
});
