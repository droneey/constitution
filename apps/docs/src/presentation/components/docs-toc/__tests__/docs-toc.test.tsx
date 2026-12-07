import { afterEach, beforeEach, describe, expect, it } from 'bun:test';

import { cleanup, screen } from '@testing-library/react';

import { collectComponentViolations } from '#/__tests__/axe.fixtures';
import type { TocHeading } from '#/libs/ui';

import { createTocFixture } from '../../../__tests__/docs.fixtures';
import type { ViewportFake } from '../../../__tests__/intersection-observer.fake';
import { createViewportFake } from '../../../__tests__/intersection-observer.fake';
import { renderOnPage } from '../../../__tests__/toc.fixtures';
import { DocsToc } from '../docs-toc';

let viewport: ViewportFake;

beforeEach(() => {
  viewport = createViewportFake();
});

afterEach(() => {
  cleanup();
  viewport.restore();
});

describe('DocsToc', () => {
  it('should show no column when the page has no headings', () => {
    // Arrange
    const toc: TocHeading[] = [];

    // Act
    renderOnPage(<DocsToc />, toc);

    // Assert
    expect(
      screen.queryByRole('heading', {
        name: 'On this page',
      }),
    ).toBeNull();
  });

  it('should list the page headings under On this page when the page has headings', () => {
    // Arrange
    const toc = createTocFixture();

    // Act
    renderOnPage(<DocsToc />, toc);

    // Assert
    expect([
      screen.getByRole('heading', {
        name: 'On this page',
      }).textContent,
      ...screen.getAllByRole('link').map((link) => link.getAttribute('href')),
    ]).toStrictEqual([
      'On this page',
      '#placement',
      '#layer',
      '#axis',
    ]);
  });

  it('should pass the WCAG 2.2 A and AA scan', async () => {
    // Arrange
    renderOnPage(<DocsToc />);

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
