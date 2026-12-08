// Run from a unit's folder: reports each declaration the unit publishes, as
// published-declarations.ts finds them, whose signature names a type declared in a package of the
// unit's `dependencies`, its peers left out: a caller who reads the signature would need that
// package's types, which only its peers are sure to install. The signature is what a declaration
// file prints of it: its annotations, heritage clauses, type parameters and members, the type
// inferred where an annotation is missing, and the unit's own declarations these name, in turn. The
// arguments name the files to leave out, as published-declarations.ts reads them.
import { readFileSync } from 'node:fs';

import type { Node } from 'typescript/unstable/ast';
import { isStringLiteral, SyntaxKind } from 'typescript/unstable/ast';
import type { Checker, Symbol as CompilerSymbol, Type } from 'typescript/unstable/async';
import { SymbolFlags } from 'typescript/unstable/async';

import type { Published, UnitFile } from './published-declarations.ts';
import { nameHost, readPublishedUnit } from './published-declarations.ts';

// A declaration of these kinds with no annotation gets the type of its initializer or its context.
const inferredValueKinds = new Set<SyntaxKind>([
  SyntaxKind.Parameter,
  SyntaxKind.PropertyAssignment,
  SyntaxKind.PropertyDeclaration,
  SyntaxKind.VariableDeclaration,
]);

// A declaration of these kinds with no annotation gets the return type of its body.
const inferredReturnKinds = new Set<SyntaxKind>([
  SyntaxKind.ArrowFunction,
  SyntaxKind.FunctionDeclaration,
  SyntaxKind.FunctionExpression,
  SyntaxKind.GetAccessor,
  SyntaxKind.MethodDeclaration,
]);

const manifest: {
  readonly dependencies?: Readonly<Record<string, string>>;
} = JSON.parse(
  // Stryker disable next-line StringLiteral: JSON.parse reads a buffer as its UTF-8 text too
  readFileSync('package.json', 'utf8'),
);
const dependencies = Object.keys(manifest.dependencies ?? {});

function findDependency(file: string): string | undefined {
  return dependencies.find((name) => file.includes(`/node_modules/${name}/`));
}

function findImported(specifier: string): string | undefined {
  return dependencies.find((name) => specifier === name || specifier.startsWith(`${name}/`));
}

function readField(node: Node, key: 'body' | 'initializer' | 'type'): unknown {
  return Reflect.get(node, key);
}

// A declaration file prints no body and no initializer, only what the signature says.
function checkIsPrinted(parent: Node, child: Node): boolean {
  return (
    readField(parent, 'initializer') !== child &&
    (readField(parent, 'body') !== child || parent.kind === SyntaxKind.ModuleDeclaration)
  );
}

function locate(node: Node): number {
  const source = node.getSourceFile();
  const offset = source.text.slice(node.pos).search(/\S/u);

  return source.getLineAndCharacterOfPosition(node.pos + Math.max(offset, 0)).line + 1;
}

async function listNamed(
  checker: Checker,
  unitPaths: ReadonlySet<string>,
  root: Node,
): Promise<ReadonlySet<string>> {
  const named = new Set<string>();
  const seenSymbols = new Set<number>();
  const seenTypes = new Set<number>();

  async function nameDeclaration(handle: CompilerSymbol['declarations'][number]): Promise<void> {
    const dependency = findDependency(handle.path);

    if (dependency !== undefined) {
      named.add(dependency);
    } else if (unitPaths.has(handle.path)) {
      const node = await handle.resolve();

      // Stryker disable next-line ConditionalExpression: a declaration of a file of the program resolves to its node always
      if (node !== undefined) {
        await walk(node);
      }
    }
  }

  async function nameSymbol(symbol: CompilerSymbol | undefined): Promise<void> {
    const target =
      symbol !== undefined && (symbol.flags & SymbolFlags.Alias) !== 0
        ? await checker.getAliasedSymbol(symbol)
        : symbol;

    if (target !== undefined && !seenSymbols.has(target.id)) {
      seenSymbols.add(target.id);
      await Promise.all(target.declarations.map(nameDeclaration));
    }
  }

  async function nameType(type: Type | undefined): Promise<void> {
    // Stryker disable next-line ConditionalExpression: the checker gives a type for each declaration and signature the walk asks of it
    if (type === undefined || seenTypes.has(type.id)) {
      return;
    }

    seenTypes.add(type.id);

    const [symbol, aliasSymbol, parts, aliasArguments, typeArguments] = await Promise.all([
      type.getSymbol(),
      type.getAliasSymbol(),
      type.isUnionType() || type.isIntersectionType() ? type.getTypes() : [],
      type.getAliasTypeArguments(),
      type.isTypeReference() ? checker.getTypeArguments(type) : [],
    ]);

    await Promise.all([
      nameSymbol(symbol),
      nameSymbol(aliasSymbol),
      ...[
        ...parts,
        ...aliasArguments,
        ...typeArguments,
      ].map(nameType),
    ]);
  }

  async function nameInferred(declaration: Node): Promise<void> {
    if (!inferredReturnKinds.has(declaration.kind)) {
      await nameType(await checker.getTypeAtLocation(declaration));
      return;
    }

    const signature = await checker.getSignatureFromDeclaration(declaration);

    await nameType(
      // Stryker disable next-line ConditionalExpression: the checker gives a signature for each declaration of these kinds
      signature === undefined ? undefined : await checker.getReturnTypeOfSignature(signature),
    );
  }

  function collect(node: Node, identifiers: Node[], inferred: Node[]): void {
    // Stryker disable next-line ConditionalExpression: besides an identifier, only an import type's specifier names a symbol, and it is read below
    if (node.kind === SyntaxKind.Identifier) {
      identifiers.push(node);
    }

    if (isStringLiteral(node) && node.parent.parent.kind === SyntaxKind.ImportType) {
      const dependency = findImported(node.text);

      if (dependency !== undefined) {
        named.add(dependency);
      }
    }

    if (
      readField(node, 'type') === undefined &&
      (inferredValueKinds.has(node.kind) || inferredReturnKinds.has(node.kind))
    ) {
      inferred.push(node);
    }

    node.forEachChild((child) => {
      if (checkIsPrinted(node, child)) {
        collect(child, identifiers, inferred);
      }
    });
  }

  async function walk(node: Node): Promise<void> {
    const identifiers: Node[] = [];
    const inferred: Node[] = [];

    collect(node, identifiers, inferred);

    const symbols = await checker.getSymbolAtLocation(identifiers);

    await Promise.all([
      ...symbols.map(nameSymbol),
      ...inferred.map(nameInferred),
    ]);
  }

  await walk(root);

  return named;
}

// Stryker disable next-line MethodExpression: the runtime and the script, first in argv, name no file of the unit
const unit = await readPublishedUnit(process.argv.slice(2));
const { checker } = unit;
const filesByPath = new Map<string, UnitFile>(
  unit.files.map((file) => [
    file.source.path,
    file,
  ]),
);
const unitPaths = new Set<string>(filesByPath.keys());

async function report({ file, node }: Published): Promise<readonly string[]> {
  const unitFile = filesByPath.get(file);
  const reexported = findDependency(file);
  const named =
    reexported === undefined
      ? unitFile === undefined
        ? new Set<string>()
        : await listNamed(checker, unitPaths, node)
      : new Set([
          reexported,
        ]);
  const name = unitFile?.name ?? file.slice(file.lastIndexOf('/node_modules/') + 1);

  return [
    ...named,
  ].map((dependency) => `${name}:${locate(node)}: ${nameHost(node)} names ${dependency}`);
}

const findings = (await Promise.all(unit.published.map(report))).flat();

await unit.close();

const reported = [
  ...new Set(findings),
].sort((a, b) =>
  a.localeCompare(b, 'en', {
    numeric: true,
  }),
);

for (const finding of reported) {
  console.log(finding);
}

if (reported.length > 0) {
  console.log(
    `${reported.length} published declarations name a package of \`dependencies\`: keep its types inside the unit, or make it a peer dependency`,
  );
  process.exitCode = 1;
}
