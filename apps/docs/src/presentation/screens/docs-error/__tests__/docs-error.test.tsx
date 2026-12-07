import { afterEach, describe, expect, it } from 'bun:test';

import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { collectScreenViolations } from '#/__tests__/axe.fixtures';

import { renderInDocs } from '../../../__tests__/docs.fixtures';
import { DocsErrorScreen } from '../docs-error';

afterEach(cleanup);

const ignoreRetry = (): void => undefined;

describe('DocsErrorScreen', () => {
  it('should say the page could not be shown in the frame of every page, and lead the reader back home', async () => {
    // Act
    await renderInDocs(<DocsErrorScreen onRetry={ignoreRetry} />);

    // Assert
    const main = screen.getByRole('main');

    expect([
      within(main).getByRole('heading', {
        level: 1,
      }).textContent,
      within(main)
        .getByRole('link', {
          name: 'Back to home',
        })
        .getAttribute('href'),
      main.id,
    ]).toStrictEqual([
      'This page could not be shown',
      '/',
      'main',
    ]);
  });

  it('should retry when the reader asks to try again', async () => {
    // Arrange
    let retries = 0;
    await renderInDocs(
      <DocsErrorScreen
        onRetry={() => {
          retries += 1;
        }}
      />,
    );

    // Act
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Try again',
      }),
    );

    // Assert
    expect(retries).toBe(1);
  });

  it('should pass the WCAG 2.2 A and AA scan', async () => {
    // Arrange
    await renderInDocs(<DocsErrorScreen onRetry={ignoreRetry} />);

    // Act
    const violations = await collectScreenViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
