// Run from a unit's folder: reads the unit's TypeScript project and finds the declarations it
// publishes, that is those an entry of its package.json (`exports`, `main`, `bin`) exports,
// directly or through re-exports. Each argument is a glob of files to leave out, or `@<file>` for
// the globs that file holds, one a line; the globs are read from the unit's folder.
// shortcut: it reads TypeScript 7's unstable API, so a new TypeScript release may break it; move to
// the stable API once TypeScript ships one.
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';

import type { Node, SourceFile } from 'typescript/unstable/ast';
import { isIdentifier, isVariableStatement, SyntaxKind } from 'typescript/unstable/ast';
import type { Checker, Symbol as CompilerSymbol, Project } from 'typescript/unstable/async';
import { API, SymbolFlags } from 'typescript/unstable/async';

export interface Published {
  readonly file: string;
  readonly node: Node;
  readonly symbol: number;
}

export interface UnitFile {
  readonly name: string;
  readonly source: SourceFile;
}

export interface PublishedUnit {
  readonly checker: Checker;
  readonly close: () => Promise<void>;
  readonly files: readonly UnitFile[];
  readonly published: readonly Published[];
}

// A declaration of these kinds is a value only, so a type-only export leaves it unpublished.
const valueOnlyKinds = new Set<SyntaxKind>([
  SyntaxKind.VariableDeclaration,
  SyntaxKind.FunctionDeclaration,
]);

// Why: an alias is declared within one of these, and no node above one is type-only, so the walk
// up from an alias stops there.
// Stryker disable next-line ArrayDeclaration: no node above a declaration is type-only, so the stop only saves the walk
const aliasHolderKinds = new Set<SyntaxKind>([
  SyntaxKind.ExportDeclaration,
  SyntaxKind.ImportDeclaration,
]);

const sourcePattern = /\.[cm]?[jt]sx?$/u;

const builtPattern = /\.d\.[cm]?ts$|\.[cm]?[jt]sx?$/u;

// Why: a build that keeps the source tree writes `src/a/b.tsx` as `dist/a/b.js` and
// `dist/a/b.d.ts`, so the path below the top folder, its ending dropped, names one module in each.
function trimToModule(name: string): string {
  // Stryker disable next-line StringLiteral: both names of a comparison lose their ending to the one text
  return name.slice(name.indexOf('/') + 1).replace(builtPattern, '');
}

// Why: a target no file of the project holds is a build's output, so the declarations it publishes
// are those of the source module it was built from.
function mapToSource(unit: string, target: string, fileNames: readonly string[]): string {
  const file = path.resolve(unit, target);

  if (fileNames.includes(file)) {
    return file;
  }

  const module = trimToModule(path.relative(unit, file));
  const [source, ...others] = fileNames.filter(
    (fileName) => trimToModule(path.relative(unit, fileName)) === module,
  );

  if (others.length > 0) {
    throw new Error(`The entry ${target} maps back to more than one source module`);
  }

  // Why: a target that maps back to nothing is reported by the caller as no file of the project.
  return source ?? file;
}

function collectTargets(value: unknown): readonly string[] {
  if (typeof value === 'string') {
    return [
      value,
    ];
  }

  if (value === null || typeof value !== 'object') {
    // Stryker disable next-line ArrayDeclaration: the filter on module endings drops any text returned here
    return [];
  }

  return Object.values(value).flatMap(collectTargets);
}

// A target's `*` stands for any text, slashes included, as in a subpath pattern of `exports`.
// shortcut: a subpath pattern is matched against the source files only, so one into a build's
// output finds no entry; map it back as `mapToSource` does once a unit exports one.
export function listEntryFiles(
  unit: string,
  manifest: Record<string, unknown>,
  fileNames: readonly string[],
): readonly string[] {
  const targets = [
    manifest.exports,
    manifest.main,
    manifest.bin,
  ]
    .flatMap(collectTargets)
    .filter((target) => sourcePattern.test(target));

  const entryFiles = targets.flatMap((target) => {
    // Stryker disable next-line StringLiteral: a split gives a first part always, so the default is never read
    const [prefix = '', suffix] = target.split('*');

    if (suffix === undefined) {
      return [
        mapToSource(unit, target, fileNames),
      ];
    }

    const start = path.resolve(unit, prefix) + (prefix.endsWith('/') ? '/' : '');

    return fileNames.filter(
      (fileName) =>
        fileName.startsWith(start) &&
        fileName.endsWith(suffix) &&
        fileName.length >= start.length + suffix.length,
    );
  });

  // Why: a built entry and its declarations map back to one source module, read once.
  return [
    ...new Set(entryFiles),
  ];
}

export function nameHost(host: Node): string {
  const named = isVariableStatement(host) ? host.declarationList.declarations[0] : host;
  // A declaration's first identifier is its name: its modifiers are keywords.
  const name = named?.forEachChild((child) => (isIdentifier(child) ? child : undefined));

  return name === undefined ? `a ${SyntaxKind[host.kind]}` : `\`${name.text}\``;
}

function readLeftOut(unit: string, args: readonly string[]): readonly string[] {
  return args.flatMap((arg) =>
    arg.startsWith('@')
      ? // Stryker disable next-line MethodExpression: a blank glob matches no file, so keeping it changes nothing
        readFileSync(path.resolve(unit, arg.slice(1)), 'utf8')
          .split('\n')
          .filter(
            // Stryker disable next-line ConditionalExpression,MethodExpression,StringLiteral: a blank glob matches no file
            (line) => line.trim() !== '',
          )
      : [
          arg,
        ],
  );
}

function checkIsTypeOnlyAlias(node: Node): boolean {
  for (let current: Node | undefined = node; current !== undefined; current = current.parent) {
    if ('isTypeOnly' in current && current.isTypeOnly === true) {
      return true;
    }

    // Stryker disable next-line ConditionalExpression,BlockStatement: no node above a declaration is type-only, so the stop only saves the walk
    if (aliasHolderKinds.has(current.kind)) {
      return false;
    }
  }

  return false;
}

// A module is published once for its type-only exports and once for its values, so the order in
// which concurrent calls reach it decides nothing.
async function listPublished(
  checker: Checker,
  entries: readonly CompilerSymbol[],
): Promise<readonly Published[]> {
  const seenModules = new Set<string>();

  // Each link of an alias chain names the next, so the chain is followed one call at a time.
  async function resolveAlias(
    symbol: CompilerSymbol,
    isTypeOnly: boolean,
  ): Promise<
    | {
        readonly isOnlyType: boolean;
        readonly target: CompilerSymbol;
      }
    | undefined
  > {
    if ((symbol.flags & SymbolFlags.Alias) === 0) {
      return {
        isOnlyType: isTypeOnly,
        target: symbol,
      };
    }

    const [nodes, next] = await Promise.all([
      Promise.all(symbol.declarations.map((handle) => handle.resolve())),
      checker.getImmediateAliasedSymbol(symbol),
    ]);
    // Stryker disable next-line MethodExpression,ConditionalExpression: an alias has one declaration, and the walk from none finds none type-only
    const isAliasTypeOnly = nodes.some((node) => node !== undefined && checkIsTypeOnlyAlias(node));

    return next === undefined ? undefined : resolveAlias(next, isTypeOnly || isAliasTypeOnly);
  }

  async function publishSymbol(
    symbol: CompilerSymbol,
    isTypeOnly: boolean,
  ): Promise<readonly Published[]> {
    const resolved = await resolveAlias(symbol, isTypeOnly);

    if (resolved === undefined) {
      return [];
    }

    const { isOnlyType, target } = resolved;
    const found = await Promise.all(
      target.declarations.map(async (handle): Promise<readonly Published[]> => {
        const node = await handle.resolve();

        // Stryker disable next-line ConditionalExpression: a declaration of a file of the program resolves to its node always
        if (node === undefined || (isOnlyType && valueOnlyKinds.has(node.kind))) {
          return [];
        }

        return node.kind === SyntaxKind.SourceFile
          ? publishModule(target, isOnlyType)
          : [
              {
                file: handle.path,
                node,
                symbol: target.id,
              },
            ];
      }),
    );

    return found.flat();
  }

  async function publishModule(
    moduleSymbol: CompilerSymbol,
    isTypeOnly: boolean,
  ): Promise<readonly Published[]> {
    const key = `${moduleSymbol.id}:${isTypeOnly}`;

    if (seenModules.has(key)) {
      return [];
    }

    seenModules.add(key);

    const exported = await checker.getExportsOfModule(moduleSymbol);
    const found = await Promise.all(exported.map((symbol) => publishSymbol(symbol, isTypeOnly)));

    return found.flat();
  }

  const found = await Promise.all(entries.map((entry) => publishModule(entry, false)));

  return found.flat();
}

// The unit's own files, by their real names: a workspace dependency's files are its own unit's.
async function listUnitFiles(project: Project, unit: string): Promise<Map<string, string>> {
  const unitFiles = new Map<string, string>();

  for (const fileName of await project.program.getSourceFileNames()) {
    const realName = realpathSync(fileName);

    if (
      realName.startsWith(`${unit}/`) &&
      !realName.includes('/node_modules/') &&
      !realName.endsWith('.d.ts')
    ) {
      unitFiles.set(realName, fileName);
    }
  }

  return unitFiles;
}

async function listEntrySymbols(
  project: Project,
  unit: string,
  unitFiles: ReadonlyMap<string, string>,
): Promise<readonly CompilerSymbol[]> {
  const manifest: Record<string, unknown> = JSON.parse(
    // Stryker disable next-line StringLiteral: JSON.parse reads a buffer as its UTF-8 text too
    readFileSync(path.join(unit, 'package.json'), 'utf8'),
  );
  const symbols = await Promise.all(
    listEntryFiles(unit, manifest, [
      ...unitFiles.keys(),
    ]).map(async (entryFile) => {
      const sourceFile = await project.program.getSourceFile(unitFiles.get(entryFile) ?? entryFile);

      if (sourceFile === undefined) {
        throw new Error(
          `The entry ${path.relative(unit, entryFile)} is not a file of the TypeScript project`,
        );
      }

      // An entry that is a script, not a module, exports nothing.
      return project.checker.getSymbolAtLocation(sourceFile);
    }),
  );

  return symbols.filter((symbol) => symbol !== undefined);
}

async function listFiles(
  project: Project,
  unit: string,
  unitFiles: ReadonlyMap<string, string>,
): Promise<readonly UnitFile[]> {
  const files = await Promise.all(
    [
      ...unitFiles,
    ].map(async ([realName, fileName]) => ({
      name: path.relative(unit, realName),
      source: await project.program.getSourceFile(fileName),
    })),
  );

  // Stryker disable next-line MethodExpression,ConditionalExpression: every file the program names has its source file
  return files.filter((file): file is UnitFile => file.source !== undefined);
}

export async function readPublishedUnit(args: readonly string[]): Promise<PublishedUnit> {
  const unit = realpathSync(process.cwd());
  const leftOut = readLeftOut(unit, args);
  // Stryker disable next-line ObjectLiteral: the API's own working folder is the unit's already
  const api = new API({
    cwd: unit,
  });

  // The nodes are read through the API, so it stays open until the caller is done with them.
  try {
    const snapshot = await api.updateSnapshot({
      openProject: path.join(unit, 'tsconfig.json'),
    });
    const [project] = snapshot.getProjects();

    if (project === undefined) {
      throw new Error(`No TypeScript project opens at ${unit}`);
    }

    const unitFiles = await listUnitFiles(project, unit);
    const [published, files] = await Promise.all([
      listEntrySymbols(project, unit, unitFiles).then((entries) =>
        listPublished(project.checker, entries),
      ),
      listFiles(project, unit, unitFiles),
    ]);

    return {
      checker: project.checker,
      close: async () => {
        await api.close();
      },
      files: files.filter(({ name }) => !leftOut.some((glob) => path.matchesGlob(name, glob))),
      published,
    };
  } catch (error) {
    await api.close();
    throw error;
  }
}
