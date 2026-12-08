// Run from a unit's folder: reports each declaration the unit publishes, as
// published-declarations.ts finds them, that carries no JSDoc. A name declared more than once, such
// as a value and its type of one name or a function's overloads, needs JSDoc on one of them. The
// arguments name the files to leave out, as published-declarations.ts reads them.
import type { Node } from 'typescript/unstable/ast';
import { SyntaxKind } from 'typescript/unstable/ast';

import type { UnitFile } from './published-declarations.ts';
import { nameHost, readPublishedUnit } from './published-declarations.ts';

// A variable's JSDoc stands on the statement that declares it.
function findDocumented(node: Node): Node {
  return node.kind === SyntaxKind.VariableDeclaration ? node.parent.parent : node;
}

function locate(file: UnitFile, node: Node): number {
  const offset = file.source.text.slice(node.pos).search(/\S/u);

  return file.source.getLineAndCharacterOfPosition(node.pos + Math.max(offset, 0)).line + 1;
}

// Stryker disable next-line MethodExpression: the runtime and the script, first in argv, name no file of the unit
const unit = await readPublishedUnit(process.argv.slice(2));
const filesByPath = new Map<string, UnitFile>(
  unit.files.map((file) => [
    file.source.path,
    file,
  ]),
);
const bySymbol = new Map<
  number,
  {
    readonly file: UnitFile;
    readonly node: Node;
  }[]
>();

for (const { file, node, symbol } of unit.published) {
  const unitFile = filesByPath.get(file);

  if (unitFile !== undefined) {
    bySymbol.set(symbol, [
      ...(bySymbol.get(symbol) ?? []),
      {
        file: unitFile,
        node: findDocumented(node),
      },
    ]);
  }
}

const findings: string[] = [];

for (const declarations of bySymbol.values()) {
  const [first] = declarations;

  // Stryker disable next-line ConditionalExpression: a symbol is grouped with one declaration at least
  if (first !== undefined && !declarations.some(({ node }) => (node.jsDoc ?? []).length > 0)) {
    findings.push(
      `${first.file.name}:${locate(first.file, first.node)}: ${nameHost(first.node)} is published with no JSDoc`,
    );
  }
}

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
    `${reported.length} published declarations with no JSDoc: tell each caller what the declaration does for it`,
  );
  process.exitCode = 1;
}
