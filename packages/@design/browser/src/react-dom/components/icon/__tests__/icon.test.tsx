import { afterEach, describe, expect, it } from 'bun:test';

import { cleanup, render, screen } from '@testing-library/react';

import { collectComponentViolations } from '#/react-dom/__tests__/axe.fixtures';
import {
  applyStylesheet,
  removeStylesheets,
  TOKEN_VALUES,
} from '#/react-dom/__tests__/styles.fixtures';

import { Icon } from '../icon';
import { IconName } from '../icon.constants';

afterEach(() => {
  cleanup();
  removeStylesheets();
});

describe('Icon', () => {
  it.each(Object.values(IconName))('should draw %s hidden from assistive technology', (name) => {
    // Arrange
    const tree = (
      <p>
        Rules
        <Icon
          data-testid='icon'
          name={name}
        />
      </p>
    );

    // Act
    render(tree);

    // Assert
    expect(screen.getByTestId('icon').getAttribute('aria-hidden')).toBe('true');
  });

  it('should name what it means to assistive technology when it has a label', () => {
    // Arrange
    const tree = (
      <Icon
        label='Current version'
        name={IconName.Selected}
      />
    );

    // Act
    render(tree);

    // Assert
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('Current version');
  });

  it("should take its size and stroke from the theme's tokens", async () => {
    // Arrange
    await applyStylesheet(new URL('../icon.css', import.meta.url));

    const tree = (
      <Icon
        label='Expand'
        name={IconName.Expand}
      />
    );

    // Act
    render(tree);

    // Assert
    const style = getComputedStyle(screen.getByRole('img'));

    expect({
      height: style.height,
      strokeWidth: style.getPropertyValue('stroke-width'),
      width: style.width,
    }).toStrictEqual({
      height: TOKEN_VALUES['--size-icon-md'],
      strokeWidth: TOKEN_VALUES['--stroke-icon-base'],
      width: TOKEN_VALUES['--size-icon-md'],
    });
  });

  it("should keep the caller's own class", () => {
    // Arrange
    const tree = (
      <Icon
        className='spins'
        label='Expand'
        name={IconName.Expand}
      />
    );

    // Act
    render(tree);

    // Assert
    expect(screen.getByRole('img').classList.contains('spins')).toBe(true);
  });

  it.each([
    {
      condition: 'it decorates a text',
      tree: (
        <p>
          Rules
          <Icon name={IconName.Expand} />
        </p>
      ),
    },
    {
      condition: 'it has a label',
      tree: (
        <Icon
          label='Current version'
          name={IconName.Selected}
        />
      ),
    },
  ])('should break no rule of WCAG A and AA when $condition', async ({ tree }) => {
    // Arrange
    render(tree);

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
