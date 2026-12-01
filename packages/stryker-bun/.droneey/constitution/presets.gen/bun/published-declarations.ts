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
import type { Checker, Symbol as CompilerSymbol } from 'typescript/unstable/async';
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
  readonly close: () => Promise<void>;
  readonly files: readonly UnitFile[];
  readonly published: readonly Published[];
}

// A declaration of these kinds is a value only, so a type-only export leaves it unpublished.
const valueOnlyKinds = new Set<SyntaxKind>([
  SyntaxKind.VariableDeclaration,
  SyntaxKind.FunctionDeclaration,
]);

const sourcePattern = /\.[cm]?[jt]sx?$/u;

function collectTargets(value: unknown): readonly string[] {
  if (typeof value === 'string') {
    return [
      value,
    ];
  }

  if (value === null || typeof value !== 'object') {
    return [];
  }

  return Object.values(value).flatMap(collectTargets);
}

// A target's `*` stands for any text, slashes included, as in a subpath pattern of `exports`.
function listEntryFiles(unit: string, fileNames: readonly string[]): readonly string[] {
  const manifest: Record<string, unknown> = JSON.parse(
    readFileSync(path.join(unit, 'package.json'), 'utf8'),
  );
  const targets = [
    manifest['exports'],
    manifest['main'],
    manifest['bin'],
  ]
    .flatMap(collectTargets)
    .filter((target) => sourcePattern.test(target));

  return targets.flatMap((target) => {
    const [prefix = '', suffix] = target.split('*');

    if (suffix === undefined) {
      return [
        path.resolve(unit, target),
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
      ? readFileSync(path.resolve(unit, arg.slice(1)), 'utf8')
          .split('\n')
          .filter((line) => line.trim() !== '')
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

    if (
      current.kind === SyntaxKind.ExportDeclaration ||
      current.kind === SyntaxKind.ImportDeclaration
    ) {
      return false;
    }
  }

  return false;
}

async function listPublished(
  checker: Checker,
  entries: readonly CompilerSymbol[],
): Promise<readonly Published[]> {
  const published: Published[] = [];
  const seenModules = new Set<number>();

  async function publishSymbol(symbol: CompilerSymbol, isTypeOnly: boolean): Promise<void> {
    let target = symbol;
    let isOnlyType = isTypeOnly;

    while ((target.flags & SymbolFlags.Alias) !== 0) {
      for (const handle of target.declarations) {
        const node = await handle.resolve();

        isOnlyType ||= node !== undefined && checkIsTypeOnlyAlias(node);
      }

      const next = await checker.getImmediateAliasedSymbol(target);

      if (next === undefined) {
        return;
      }

      target = next;
    }

    for (const handle of target.declarations) {
      const node = await handle.resolve();

      if (node === undefined || (isOnlyType && valueOnlyKinds.has(node.kind))) {
        continue;
      }

      if (node.kind === SyntaxKind.SourceFile) {
        await publishModule(target, isOnlyType);
      } else {
        published.push({
          file: handle.path,
          node,
          symbol: target.id,
        });
      }
    }
  }

  async function publishModule(moduleSymbol: CompilerSymbol, isTypeOnly: boolean): Promise<void> {
    if (seenModules.has(moduleSymbol.id)) {
      return;
    }

    seenModules.add(moduleSymbol.id);

    for (const exported of await checker.getExportsOfModule(moduleSymbol)) {
      await publishSymbol(exported, isTypeOnly);
    }
  }

  for (const entry of entries) {
    await publishModule(entry, false);
  }

  return published;
}

export async function readPublishedUnit(args: readonly string[]): Promise<PublishedUnit> {
  const unit = realpathSync(process.cwd());
  const leftOut = readLeftOut(unit, args);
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

    // The unit's own files, by their real names: a workspace dependency's files are its own unit's.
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

    const entrySymbols: CompilerSymbol[] = [];

    for (const entryFile of listEntryFiles(unit, [
      ...unitFiles.keys(),
    ])) {
      const sourceFile = await project.program.getSourceFile(unitFiles.get(entryFile) ?? entryFile);

      if (sourceFile === undefined) {
        throw new Error(
          `The entry ${path.relative(unit, entryFile)} is not a file of the TypeScript project`,
        );
      }

      // An entry that is a script, not a module, exports nothing.
      const moduleSymbol = await project.checker.getSymbolAtLocation(sourceFile);

      if (moduleSymbol !== undefined) {
        entrySymbols.push(moduleSymbol);
      }
    }

    const published = await listPublished(project.checker, entrySymbols);
    const files: UnitFile[] = [];

    for (const [realName, fileName] of unitFiles) {
      const name = path.relative(unit, realName);
      const source = await project.program.getSourceFile(fileName);

      if (source !== undefined && !leftOut.some((glob) => path.matchesGlob(name, glob))) {
        files.push({
          name,
          source,
        });
      }
    }

    return {
      close: async () => {
        await api.close();
      },
      files,
      published,
    };
  } catch (error) {
    await api.close();
    throw error;
  }
}
