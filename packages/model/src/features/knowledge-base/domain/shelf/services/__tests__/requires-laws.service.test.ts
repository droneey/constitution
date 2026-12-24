import { describe, expect, it } from 'bun:test';

import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { buildShelf } from '../../value-objects/__tests__/shelf.fixtures';
import { listRequiresFindings } from '../requires-laws.service';

const buildFound = (code: FindingCode, subject: string, ...detail: readonly string[]): Finding =>
  prepareFinding(LawFamily.Dependencies, code)(subject, ...detail);

describe('listRequiresFindings', () => {
  it.each<{
    readonly chapters: string;
    readonly condition: string;
    readonly found: readonly Finding[];
  }>([
    {
      chapters: '{}',
      condition: 'every chapter requires only chapters of its rank or below, outside its own chain',
      found: [],
    },
    {
      chapters: 'python: { rank: 3, requires: [react] }',
      condition: 'a chapter requires one of a higher rank',
      found: [
        buildFound(FindingCode.AgainstTheChain, 'python', 'react'),
      ],
    },
    {
      chapters: 'web-http: { rank: 1, requires: [web], parents: [web] }',
      condition: 'a chapter requires its own folder parent',
      found: [
        buildFound(FindingCode.RequiresParent, 'web-http', 'web'),
      ],
    },
    {
      chapters: 'javascript: { rank: 3, requires: [typescript] }',
      condition: 'two chapters require each other',
      found: [
        buildFound(FindingCode.RequiresCycle, 'javascript', 'typescript'),
        buildFound(FindingCode.RequiresCycle, 'typescript', 'javascript'),
      ],
    },
    {
      chapters: 'react: { rank: 4, requires: [typescript, javascript] }',
      condition: 'another requirement already gives a requirement',
      found: [
        buildFound(FindingCode.RequiresRedundant, 'react', 'javascript', 'typescript'),
      ],
    },
    {
      chapters: 'react-dom: { rank: 4, requires: [javascript], parents: [react] }',
      condition: 'the folder parent already gives a requirement',
      found: [
        buildFound(FindingCode.RequiresRedundant, 'react-dom', 'javascript', 'react'),
      ],
    },
  ])('should give the findings of the dependency laws when $condition', ({ chapters, found }) => {
    // Act
    const findings = listRequiresFindings(buildShelf(chapters));

    // Assert
    expect(findings).toStrictEqual(found);
  });
});
