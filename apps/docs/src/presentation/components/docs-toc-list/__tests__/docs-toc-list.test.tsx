import { afterEach, describe, expect, it } from 'bun:test';

import { cleanup, screen } from '@testing-library/react';

import { collectComponentViolations } from '#/__tests__/axe.fixtures';

import { renderOnPage } from '../../../__tests__/toc.fixtures';
import { DocsTocList } from '../docs-toc-list';

afterEach(cleanup);

describe('DocsTocList', () => {
  it('should set sections at level 0 and the entries under them at level 1', () => {
    // Act
    renderOnPage(<DocsTocList />);

    // Assert
    expect(screen.getAllByRole('link').map((link) => link.dataset.level)).toStrictEqual([
      '0',
      '1',
      '1',
    ]);
  });

  it('should pass the WCAG 2.2 A and AA scan', async () => {
    // Arrange
    renderOnPage(<DocsTocList />);

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
