import path from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  layFolder,
  removeLaidFolders,
  runPluginAt,
  unitTsconfig,
} from './published-declarations.fixtures.ts';

afterEach(removeLaidFolders);

const plugin = 'published-declaration-names-no-own-dependency.ts';

function layUnit(manifest: Readonly<Record<string, unknown>>): string {
  return path.join(
    layFolder({
      'unit/node_modules/dep/index.d.ts': [
        'export interface DepType {',
        '  readonly count: number;',
        '}',
        'export declare class DepClass {}',
        'export declare function makeDep(): DepType;',
        'export declare function maybeDep(): DepType | undefined;',
        'export declare function bothDep(): DepType & { readonly extra: 1 };',
        'export declare function onDep<T extends (event: DepType) => void>(handler: T): T;',
        '',
      ].join('\n'),
      'unit/node_modules/dep/package.json': JSON.stringify({
        name: 'dep',
        types: './index.d.ts',
      }),
      'unit/node_modules/peer/index.d.ts': [
        "import type { DepType } from 'dep';",
        'export interface PeerType {',
        '  readonly dep: DepType;',
        '}',
        'export declare const peerValue: DepType;',
        '',
      ].join('\n'),
      'unit/node_modules/peer/package.json': JSON.stringify({
        name: 'peer',
        types: './index.d.ts',
      }),
      'unit/package.json': JSON.stringify({
        main: './src/index.ts',
        ...manifest,
      }),
      'unit/src/generated.ts':
        "import type { DepType } from 'dep';\nexport type Generated = DepType;\n",
      'unit/src/index.ts': [
        "import type { DepType } from 'dep';",
        "import { bothDep, makeDep, maybeDep, onDep } from 'dep';",
        "import type { PeerType, peerValue } from 'peer';",
        "import type { Local } from './local.ts';",
        "export type { PeerType as Peer } from 'peer';",
        "export type { Generated } from './generated.ts';",
        'export type Annotated = DepType;',
        'export interface Heritage extends DepType {}',
        'export declare function generic<T extends DepType>(): T;',
        'export const inferred = makeDep();',
        'export const maybe = maybeDep();',
        'export const both = bothDep();',
        'const partialSource: Partial<DepType> = {};',
        'export const partial = partialSource;',
        'const listSource: DepType[] = [];',
        'export const list = listSource;',
        'export function create() { return makeDep(); }',
        'export const arrow = () => makeDep();',
        'export const expression = function () { return makeDep(); };',
        'export function withDefault(value = makeDep()): void {}',
        'export class WithProperty { held = makeDep(); }',
        'export class WithGetter { get got() { return makeDep(); } }',
        'export class WithMethod { make() { return makeDep(); } }',
        'export const literal = { inner: makeDep() };',
        "export type Whole = typeof import('dep');",
        "export type Sub = typeof import('dep/extra');",
        "export type FromPeer = typeof import('peer');",
        "export type Generic = import('peer').PeerBox<Array<number>>;",
        "export type Literal = 'dep';",
        'export const hidden = makeDep().count;',
        'export function quiet(): void { makeDep(); }',
        'export declare namespace Space { const inside: DepType; }',
        'export type ViaLocal = Local;',
        'export type ViaPeer = PeerType;',
        'export type ViaPeerValue = typeof peerValue;',
        'export type Recursive = { readonly next: Recursive; readonly dep: DepType };',
        'type Nested = readonly Nested[] | DepType;',
        'declare const nestedSource: Nested;',
        'export const nested = nestedSource;',
        'export const handler = onDep((event) => {});',
        "export const viaPeerIndex: PeerType['dep'] = peerValue;",
        "export { DepClass } from 'dep';",
        '',
      ].join('\n'),
      'unit/src/local.ts':
        "import type { DepType } from 'dep';\nexport interface Local { readonly dep: DepType }\n",
      'unit/tsconfig.json': unitTsconfig,
    }),
    'unit',
  );
}

describe('published-declaration-names-no-own-dependency', () => {
  it('should report each published declaration whose signature names a package of `dependencies`, and fail', async () => {
    // Arrange
    const unit = layUnit({
      dependencies: {
        dep: '1.0.0',
      },
      peerDependencies: {
        peer: '1.0.0',
      },
    });

    // Act
    const run = await runPluginAt(plugin, unit, [
      'src/generated.ts',
    ]);

    // Assert
    expect(run).toStrictEqual({
      exitCode: 1,
      lines: [
        'node_modules/dep/index.d.ts:4: `DepClass` names dep',
        'src/index.ts:7: `Annotated` names dep',
        'src/index.ts:8: `Heritage` names dep',
        'src/index.ts:9: `generic` names dep',
        'src/index.ts:10: `inferred` names dep',
        'src/index.ts:11: `maybe` names dep',
        'src/index.ts:12: `both` names dep',
        'src/index.ts:14: `partial` names dep',
        'src/index.ts:16: `list` names dep',
        'src/index.ts:17: `create` names dep',
        'src/index.ts:18: `arrow` names dep',
        'src/index.ts:19: `expression` names dep',
        'src/index.ts:20: `withDefault` names dep',
        'src/index.ts:21: `WithProperty` names dep',
        'src/index.ts:22: `WithGetter` names dep',
        'src/index.ts:23: `WithMethod` names dep',
        'src/index.ts:24: `literal` names dep',
        'src/index.ts:25: `Whole` names dep',
        'src/index.ts:26: `Sub` names dep',
        'src/index.ts:32: `Space` names dep',
        'src/index.ts:33: `ViaLocal` names dep',
        'src/index.ts:36: `Recursive` names dep',
        'src/index.ts:39: `nested` names dep',
        'src/index.ts:40: `handler` names dep',
        '24 published declarations name a package of `dependencies`: keep its types inside the unit, or make it a peer dependency',
      ],
    });
  });

  it('should pass when the unit has no `dependencies`', async () => {
    // Arrange
    const unit = layUnit({});

    // Act
    const run = await runPluginAt(plugin, unit, []);

    // Assert
    expect(run).toStrictEqual({
      exitCode: 0,
      lines: [],
    });
  });
});
