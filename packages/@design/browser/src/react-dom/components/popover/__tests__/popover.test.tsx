import { afterEach, describe, expect, it, mock } from 'bun:test';

import type { ComponentProps, ReactElement } from 'react';

import { cleanup, render, screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import userEvent from '@testing-library/user-event';

import { collectComponentViolations } from '#/react-dom/__tests__/axe.fixtures';
import {
  applyStylesheet,
  removeStylesheets,
  TOKEN_VALUES,
} from '#/react-dom/__tests__/styles.fixtures';

import { Popover } from '../popover';
import { PopoverAlign, PopoverPositionMethod, PopoverWidth } from '../popover.constants';

afterEach(() => {
  cleanup();
  removeStylesheets();
});

const createPopover = (
  popoverProps: Omit<ComponentProps<typeof Popover>, 'children'> = {},
  panelProps: Omit<ComponentProps<typeof Popover.Panel>, 'children'> = {},
): ReactElement => (
  <Popover {...popoverProps}>
    <Popover.Trigger>Versions</Popover.Trigger>
    <Popover.Panel {...panelProps}>0.80.0</Popover.Panel>
  </Popover>
);

const createOpenPopover = (
  panelProps: Omit<ComponentProps<typeof Popover.Panel>, 'children'> = {},
): ReactElement =>
  createPopover(
    {
      defaultOpen: true,
    },
    panelProps,
  );

const getTrigger = (): HTMLElement =>
  screen.getByRole('button', {
    name: 'Versions',
  });

describe('Popover', () => {
  it.each([
    {
      event: 'its trigger is clicked',
      act: (user: UserEvent): Promise<void> => user.click(getTrigger()),
    },
    {
      event: 'Enter is pressed on its trigger',
      act: (user: UserEvent): Promise<void> => user.keyboard('{Tab}{Enter}'),
    },
  ])('should open its panel when $event', async ({ act }) => {
    // Arrange
    const user = userEvent.setup();

    render(createPopover());

    // Act
    await act(user);

    // Assert
    expect((await screen.findByRole('dialog')).textContent).toBe('0.80.0');
  });

  it('should tell its owner when it opens', async () => {
    // Arrange
    const user = userEvent.setup();
    const onOpenChange = mock((_open: boolean): void => undefined);

    render(
      createPopover({
        onOpenChange,
        open: false,
      }),
    );

    // Act
    await user.click(getTrigger());

    // Assert
    expect(onOpenChange.mock.calls.map(([open]) => open)).toStrictEqual([
      true,
    ]);
  });

  it('should draw its panel as wide as its content, centred on its trigger and scrolling with the page when it is given no other', async () => {
    // Act
    render(createOpenPopover());

    // Assert
    const panel = await screen.findByRole('dialog');

    expect({
      align: panel.getAttribute('data-align'),
      position: panel.parentElement?.style.position,
      width: panel.getAttribute('data-width'),
    }).toStrictEqual({
      align: 'center',
      position: 'absolute',
      width: 'content',
    });
  });

  it('should draw its panel in the width it is given', async () => {
    // Act
    render(
      createOpenPopover({
        width: PopoverWidth.Available,
      }),
    );

    // Assert
    expect((await screen.findByRole('dialog')).getAttribute('data-width')).toBe('available');
  });

  it.each(Object.values(PopoverAlign))(
    'should align its panel at %s of its trigger',
    async (align) => {
      // Act
      render(
        createOpenPopover({
          align,
        }),
      );

      // Assert
      expect((await screen.findByRole('dialog')).getAttribute('data-align')).toBe(align);
    },
  );

  it.each(Object.values(PopoverPositionMethod))(
    'should place its panel by %s position when it is given that method',
    async (positionMethod) => {
      // Act
      render(
        createOpenPopover({
          positionMethod,
        }),
      );

      // Assert
      const panel = await screen.findByRole('dialog');

      expect(panel.parentElement?.style.position).toBe(positionMethod);
    },
  );

  it('should mark its trigger open by its own attribute while its panel is open', async () => {
    // Arrange
    const user = userEvent.setup();

    render(createPopover());

    const trigger = getTrigger();
    const wasMarkedClosed = trigger.hasAttribute('data-popover-open');

    // Act
    await user.click(trigger);

    // Assert
    await screen.findByRole('dialog');

    expect({
      closed: wasMarkedClosed,
      open: trigger.getAttribute('data-popover-open'),
    }).toStrictEqual({
      closed: false,
      open: '',
    });
  });

  it("should draw its panel on the raised surface the theme's tokens give it", async () => {
    // Arrange
    await applyStylesheet(new URL('../popover.css', import.meta.url));

    // Act
    render(createOpenPopover());

    // Assert
    const style = getComputedStyle(await screen.findByRole('dialog'));

    expect({
      backgroundColor: style.backgroundColor,
      borderColor: style.borderTopColor,
      borderRadius: style.borderTopLeftRadius,
      boxShadow: style.boxShadow,
      color: style.color,
      minWidth: style.minWidth,
      padding: style.paddingTop,
    }).toStrictEqual({
      backgroundColor: TOKEN_VALUES['--color-surface-overlay'],
      borderColor: TOKEN_VALUES['--color-border-base'],
      borderRadius: TOKEN_VALUES['--radius-surface-overlay'],
      boxShadow: TOKEN_VALUES['--shadow-surface-overlay'],
      color: TOKEN_VALUES['--color-text-primary'],
      minWidth: TOKEN_VALUES['--size-popup-min'],
      padding: TOKEN_VALUES['--space-inset-2xs'],
    });
  });

  it('should close its panel and give the focus back to its trigger when Escape is pressed', async () => {
    // Arrange
    const user = userEvent.setup();

    render(createPopover());
    await user.tab();
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog');

    // Act
    await user.keyboard('{Escape}');

    // Assert
    await waitFor(() => {
      expect({
        focused: document.activeElement,
        panels: screen.queryAllByRole('dialog'),
      }).toStrictEqual({
        focused: getTrigger(),
        panels: [],
      });
    });
  });

  it('should name its panel by the label it is given', async () => {
    // Act
    render(
      createOpenPopover({
        'aria-label': 'Versions of the rules',
      }),
    );

    // Assert
    expect(
      (
        await screen.findByRole('dialog', {
          name: 'Versions of the rules',
        })
      ).textContent,
    ).toBe('0.80.0');
  });

  it('should break no rule of WCAG A and AA when its panel is open', async () => {
    // Arrange
    render(
      createOpenPopover({
        'aria-label': 'Versions of the rules',
      }),
    );
    await screen.findByRole('dialog');

    // Act
    const violations = await collectComponentViolations();

    // Assert
    expect(violations).toStrictEqual([]);
  });
});
