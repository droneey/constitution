// Run from a unit's folder: reports each JSDoc that stands on a declaration the unit does not
// publish, with its members, as published-declarations.ts finds them. A JSDoc with a `@throws` tag,
// which names an expected failure, or a `@deprecated` tag, which marks code kept for old callers,
// is exempt. The arguments name the files to leave out, as published-declarations.ts reads them.
import type { Node } from 'typescript/unstable/ast';
import { SyntaxKind } from 'typescript/unstable/ast';

import type { Published } from './published-declarations.ts';
import { nameHost, readPublishedUnit } from './published-declarations.ts';

// A JSDoc inside a body documents a local of the published declaration, not one of its members.
const bodyKinds = new Set<SyntaxKind>([
  SyntaxKind.Block,
  SyntaxKind.ArrowFunction,
  SyntaxKind.FunctionExpression,
]);

function checkIsWithinSpan(host: Node, span: Node): boolean {
  if (host.pos < span.pos || host.end > span.end) {
    return false;
  }

  for (
    let current = host.parent;
    current !== undefined && current.pos >= span.pos;
    current = current.parent
  ) {
    if (current.pos === span.pos && current.end === span.end) {
      return true;
    }

    if (bodyKinds.has(current.kind)) {
      return false;
    }
  }

  return true;
}

function checkIsPublished(host: Node, published: readonly Published[]): boolean {
  return published.some(
    ({ node }) => (node.pos >= host.pos && node.end <= host.end) || checkIsWithinSpan(host, node),
  );
}

const unit = await readPublishedUnit(process.argv.slice(2));
const findings: string[] = [];

for (const { name, source } of unit.files) {
  const published = unit.published.filter(({ file }) => file === source.path);

  function visit(node: Node): void {
    for (const jsDoc of node.jsDoc ?? []) {
      const start = source.text.indexOf('/**', jsDoc.pos);
      const text = source.text.slice(start, jsDoc.end);

      if (!(/@(?:throws|deprecated)\b/u.test(text) || checkIsPublished(node, published))) {
        const { line } = source.getLineAndCharacterOfPosition(start);

        findings.push(
          `${name}:${line + 1}: JSDoc on ${nameHost(node)}, which the package does not publish`,
        );
      }
    }

    node.forEachChild(visit);
  }

  visit(source);
}

await unit.close();

for (const finding of findings) {
  console.log(finding);
}

if (findings.length > 0) {
  console.log(
    `${findings.length} JSDoc on declarations the package does not publish: delete them, or keep only what a comment of a known kind says`,
  );
  process.exitCode = 1;
}
