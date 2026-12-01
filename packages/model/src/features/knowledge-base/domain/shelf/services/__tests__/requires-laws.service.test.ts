import { describe, expect, it } from 'bun:test';

import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import type { Shelf } from '../../value-objects';
import { buildChapter, buildShelf, shelf } from '../../value-objects/__tests__/shelf.fixtures';
import { listRequiresFindings } from '../requires-laws.service';

describe('listRequiresFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly given: Shelf;
  }>([
    {
      condition:
        'when every chapter requires only chapters of its rank or below, outside its own chain',
      found: [],
      given: shelf,
    },
    {
      condition: 'when a chapter requires one of a higher rank',
      found: [
        {
          code: FindingCode.AgainstTheChain,
          detail: [
            'react',
          ],
          family: LawFamily.Dependencies,
          subject: 'python',
        },
      ],
      given: buildShelf({
        python: buildChapter(3, [
          'react',
        ]),
      }),
    },
    {
      condition: 'when a chapter requires its own folder parent',
      found: [
        {
          code: FindingCode.RequiresParent,
          detail: [
            'web',
          ],
          family: LawFamily.Dependencies,
          subject: 'web-http',
        },
      ],
      given: buildShelf({
        'web-http': buildChapter(
          1,
          [
            'web',
          ],
          [
            'web',
          ],
        ),
      }),
    },
    {
      condition: 'when two chapters require each other',
      found: [
        {
          code: FindingCode.RequiresCycle,
          detail: [
            'typescript',
          ],
          family: LawFamily.Dependencies,
          subject: 'javascript',
        },
        {
          code: FindingCode.RequiresCycle,
          detail: [
            'javascript',
          ],
          family: LawFamily.Dependencies,
          subject: 'typescript',
        },
      ],
      given: buildShelf({
        javascript: buildChapter(3, [
          'typescript',
        ]),
      }),
    },
    {
      condition: 'when another requirement already gives a requirement',
      found: [
        {
          code: FindingCode.RequiresRedundant,
          detail: [
            'javascript',
            'typescript',
          ],
          family: LawFamily.Dependencies,
          subject: 'react',
        },
      ],
      given: buildShelf({
        react: buildChapter(4, [
          'typescript',
          'javascript',
        ]),
      }),
    },
    {
      condition: 'when the folder parent already gives a requirement',
      found: [
        {
          code: FindingCode.RequiresRedundant,
          detail: [
            'javascript',
            'react',
          ],
          family: LawFamily.Dependencies,
          subject: 'react-dom',
        },
      ],
      given: buildShelf({
        'react-dom': buildChapter(
          4,
          [
            'javascript',
          ],
          [
            'react',
          ],
        ),
      }),
    },
  ])('should give the findings of the dependency laws $condition', ({ found, given }) => {
    // Act
    const findings = listRequiresFindings(given);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});
