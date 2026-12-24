import { afterEach, describe, expect, it } from 'bun:test';

import { cleanup, renderHook, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import userEvent from '@testing-library/user-event';

import { applyStylesheet, removeStylesheets } from '#/react-dom/__tests__/styles.fixtures';

import { GLIDE_TEST_ID } from '../glide.constants';
import { useGlide } from '../glide.hooks';
import {
  awaitNextMutation,
  countBlocks,
  createElement,
  createLink,
  createPlacement,
  createToc,
  focusUnshown,
  GLIDE_LISTS_FIXTURE,
  getLink,
  getOption,
  holdPointerOver,
  layOut,
  mountElement,
  mountResults,
  mountVersions,
  pointOverText,
  readBlockStyle,
  readPlacement,
  selectFirstBlock,
  UNTOUCHED_BLOCK_FIXTURE,
} from './glide.fixtures';

afterEach(() => {
  cleanup();
  removeStylesheets();
  document.body.replaceChildren();
});

const readDrawing = (list: HTMLElement) => {
  const { opacity, transitionProperty } = getComputedStyle(selectFirstBlock(list));

  return {
    opacity,
    transitionProperty,
  };
};

describe('useGlide', () => {
  it('should give every list on the page one block, hidden from assistive technology', () => {
    // Arrange
    const versions = mountVersions();
    const toc = mountElement(createToc());

    // Act
    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Assert
    expect([
      countBlocks(versions),
      countBlocks(toc),
      selectFirstBlock(versions).getAttribute('aria-hidden'),
    ]).toStrictEqual([
      1,
      1,
      'true',
    ]);
  });

  it.each([
    {
      condition: 'its own styles leave it in the flow',
      style: '',
      position: 'relative',
    },
    {
      condition: 'its own styles position it',
      style: 'position: absolute',
      position: 'absolute',
    },
  ])(
    'should hold the block inside its list, in a stacking context of its own, when $condition',
    async ({ style, position }) => {
      // Arrange
      await applyStylesheet(new URL('../glide.css', import.meta.url));

      const versions = mountVersions(style);

      // Act
      renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

      // Assert
      expect({
        isolation: getComputedStyle(versions).isolation,
        position: getComputedStyle(versions).position,
      }).toStrictEqual({
        isolation: 'isolate',
        position,
      });
    },
  );

  it('should fade the block in on the first row, slide it between rows, fade it out when the pointer leaves, and fade it in again', async () => {
    // Arrange
    await applyStylesheet(new URL('../glide.css', import.meta.url));

    const versions = mountVersions();
    const user = userEvent.setup();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Act
    await user.hover(getLink('v2'));

    // Assert
    expect(readDrawing(versions)).toStrictEqual({
      opacity: '1',
      transitionProperty: 'opacity',
    });

    // Act
    await user.hover(getLink('v3'));

    // Assert
    expect(readDrawing(versions)).toStrictEqual({
      opacity: '1',
      transitionProperty: 'translate, width, height, opacity, scale',
    });

    // Act
    await user.unhover(versions);

    // Assert
    expect(readDrawing(versions)).toStrictEqual({
      opacity: '0',
      transitionProperty: 'translate, width, height, opacity, scale',
    });

    // Act
    await user.hover(getLink('v2'));

    // Assert
    expect(readDrawing(versions)).toStrictEqual({
      opacity: '1',
      transitionProperty: 'opacity',
    });
  });

  it('should fade the block out over a row that shows a fill of its own', async () => {
    // Arrange
    await applyStylesheet(new URL('../glide.css', import.meta.url));

    const versions = mountVersions();
    const user = userEvent.setup();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Act
    await user.hover(getLink('v1'));

    // Assert
    expect(getComputedStyle(selectFirstBlock(versions)).opacity).toBe('0');
  });

  it.each([
    {
      event: 'the mouse is over',
      act: (user: UserEvent): Promise<void> => user.hover(getLink('v2')),
    },
    {
      event: 'the keyboard focuses',
      act: (user: UserEvent): Promise<void> => user.keyboard('{Tab}{Tab}'),
    },
  ])('should slide the block under the row $event', async ({ act }) => {
    // Arrange
    const versions = mountVersions();
    const user = userEvent.setup();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Act
    await act(user);

    // Assert
    expect(readPlacement(selectFirstBlock(versions))).toStrictEqual(createPlacement('4px 36px'));
  });

  it('should add up the offsets of every element between the row and the list', async () => {
    // Arrange
    const link = createLink('Layers');
    const entry = createElement('span', {}, link);
    const toc = mountElement(createToc(entry));
    const user = userEvent.setup();

    layOut(entry, 8, 100);
    layOut(link, 2, 3);
    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Act
    await user.hover(link);

    // Assert
    expect(readPlacement(selectFirstBlock(toc)).translate).toBe('10px 103px');
  });

  it.each<{
    readonly act: (user: UserEvent) => unknown;
    readonly event: string;
  }>([
    {
      event: 'a touch moves over a row',
      act: (user) =>
        user.pointer([
          {
            keys: '[TouchA>]',
            target: screen.getByText('Versions of the Constitution'),
          },
          {
            pointerName: 'TouchA',
            target: getLink('v2'),
          },
        ]),
    },
    {
      event: 'the pointer is over no row',
      act: (user) => user.hover(screen.getByText('Versions of the Constitution')),
    },
    {
      event: 'the pointer leaves the list from no row',
      act: async (user) => {
        await user.hover(screen.getByText('Versions of the Constitution'));
        await user.unhover(screen.getByRole('navigation'));
      },
    },
    {
      event: 'the pointer event targets the text of a row',
      act: () => pointOverText(getLink('v2')),
    },
    {
      event: 'focus arrives without being shown',
      act: () => focusUnshown(getLink('v2')),
    },
  ])('should leave the block where it is when $event', async ({ act }) => {
    // Arrange
    const versions = mountVersions();
    const user = userEvent.setup();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Act
    await act(user);

    // Assert
    expect(readBlockStyle(selectFirstBlock(versions))).toStrictEqual(UNTOUCHED_BLOCK_FIXTURE);
  });

  it('should ignore a row outside the list that holds it', async () => {
    // Arrange
    const versions = mountVersions();
    const user = userEvent.setup();

    mountElement(
      createElement(
        'a',
        {
          href: '#outer',
        },
        versions,
      ),
    );
    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Act
    await user.hover(screen.getByText('Versions of the Constitution'));

    // Assert
    expect(readBlockStyle(selectFirstBlock(versions))).toStrictEqual(UNTOUCHED_BLOCK_FIXTURE);
  });

  it('should place the block again when the pointer comes back over the same row', async () => {
    // Arrange
    const versions = mountVersions();
    const user = userEvent.setup();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));
    await user.hover(getLink('v2'));
    layOut(getLink('v2'), 6, 40);
    await user.hover(screen.getByText('Versions of the Constitution'));

    // Act
    await user.hover(getLink('v2'));

    // Assert
    expect(readPlacement(selectFirstBlock(versions)).translate).toBe('6px 40px');
  });

  it.each([
    {
      event: 'the keyboard focuses an element of the list that is no row',
      act: (user: UserEvent): Promise<void> => user.keyboard('{Tab}{Tab}'),
    },
    {
      event: 'focus leaves the list and the pointer is not over it',
      act: (user: UserEvent): Promise<void> => user.click(document.body),
    },
  ])('should hide the block when $event', async ({ act }) => {
    // Arrange
    const versions = mountVersions();
    const user = userEvent.setup();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));
    await user.keyboard('{Tab}{Tab}');

    // Act
    await act(user);

    // Assert
    expect(readBlockStyle(selectFirstBlock(versions)).isVisible).toBe(false);
  });

  it('should keep the block when focus leaves the list while the pointer is over it', async () => {
    // Arrange
    const versions = mountVersions();
    const user = userEvent.setup();

    holdPointerOver(versions);
    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));
    await user.keyboard('{Tab}{Tab}');

    // Act
    await user.click(document.body);

    // Assert
    expect(readBlockStyle(selectFirstBlock(versions)).isVisible).toBe(true);
  });

  it('should place the block under the row a list marks when the list opens', () => {
    // Arrange
    const results = mountResults();

    // Act
    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Assert
    expect(readPlacement(selectFirstBlock(results))).toStrictEqual(createPlacement('0px 40px'));
  });

  it('should follow the mark from row to row, and hide the block when no row is marked', async () => {
    // Arrange
    const results = mountResults();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));
    getOption('Layers').setAttribute('aria-selected', 'false');

    // Act
    getOption('Placement').setAttribute('aria-selected', 'true');

    // Assert
    await waitFor(() =>
      expect(readPlacement(selectFirstBlock(results))).toStrictEqual(createPlacement('0px 0px')),
    );

    // Act
    getOption('Placement').setAttribute('aria-selected', 'false');

    // Assert
    await waitFor(() => expect(readBlockStyle(selectFirstBlock(results)).isVisible).toBe(false));
  });

  it('should hide the block when the marked row leaves the list', async () => {
    // Arrange
    const results = mountResults();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Act
    getOption('Layers').remove();

    // Assert
    await waitFor(() => expect(readBlockStyle(selectFirstBlock(results)).isVisible).toBe(false));
  });

  it('should fade the block of a group of radios out over the checked radio it highlights', () => {
    // Arrange
    const radio = createElement(
      'div',
      {
        role: 'menuitemradio',
        'aria-checked': 'true',
        'data-highlighted': '',
      },
      'Dark',
    );
    const group = createElement(
      'div',
      {
        role: 'group',
      },
      radio,
    );

    mountElement(
      createElement(
        'div',
        {
          role: 'menu',
        },
        group,
      ),
    );

    // Act
    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Assert
    expect(readBlockStyle(selectFirstBlock(group)).isVisible).toBe(false);
  });

  it.each([
    {
      condition: 'alone',
      mount: (toc: HTMLElement) => document.body.append(toc),
    },
    {
      condition: 'beside text',
      mount: (toc: HTMLElement) => document.body.append('Loose text', toc),
    },
    {
      condition: 'inside another element',
      mount: (toc: HTMLElement) => document.body.append(createElement('aside', {}, toc)),
    },
    {
      condition: 'deep in the page',
      mount: (toc: HTMLElement) => screen.getByRole('main').append(toc),
    },
  ])(
    'should give a list that opens later its block when it opens $condition',
    async ({ mount }) => {
      // Arrange
      const toc = createToc();

      mountElement(createElement('main'));
      renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

      // Act
      mount(toc);

      // Assert
      await waitFor(() => expect(countBlocks(toc)).toBe(1));
    },
  );

  it('should give a list one block when it is put on the page again', async () => {
    // Arrange
    const versions = mountVersions();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    const mutated = awaitNextMutation();

    // Act
    document.body.append(versions);

    // Assert
    await mutated;
    expect(countBlocks(versions)).toBe(1);
  });

  it('should give a list one block when the page that uses it mounts again', () => {
    // Arrange
    const versions = mountVersions();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE)).unmount();

    // Act
    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Assert
    expect(countBlocks(versions)).toBe(1);
  });

  it('should give no block to a list drawn as a picture', () => {
    // Arrange
    const figure = mountElement(createElement('figure'));
    const picture = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

    picture.setAttribute('role', 'menu');

    figure.append(picture);

    // Act
    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    // Assert
    expect(within(figure).queryAllByTestId(GLIDE_TEST_ID)).toStrictEqual([]);
  });

  it("should give a block no block of its own when a list's selector matches it too", async () => {
    // Arrange
    renderHook(() =>
      useGlide({
        div: {
          rowSelector: 'a',
        },
      }),
    );

    const mutated = awaitNextMutation();

    // Act
    const list = mountElement(createElement('div'));

    // Assert
    await mutated;
    expect(countBlocks(selectFirstBlock(list))).toBe(0);
  });

  it.each([
    {
      act: (user: UserEvent): Promise<void> => user.hover(getLink('v3')),
      event: 'the pointer moves over a row',
    },
    {
      act: (user: UserEvent): Promise<void> => user.unhover(screen.getByRole('navigation')),
      event: 'the pointer leaves',
    },
    {
      act: (user: UserEvent): Promise<void> => user.tab(),
      event: 'the keyboard focuses a row',
    },
    {
      act: async (user: UserEvent): Promise<void> => {
        await user.tab();
        await user.click(document.body);
      },
      event: 'focus leaves',
    },
  ])(
    'should take the block off a list, and leave it as it was when $event, once the page that used it is gone',
    async ({ act }) => {
      // Arrange
      const versions = mountVersions();
      const user = userEvent.setup();
      const { unmount } = renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

      await user.hover(getLink('v2'));

      const block = selectFirstBlock(versions);

      unmount();

      // Act
      await act(user);

      // Assert
      expect({
        blocks: countBlocks(versions),
        style: readBlockStyle(block),
      }).toStrictEqual({
        blocks: 0,
        style: {
          ...createPlacement('4px 36px'),
          isVisible: true,
          isEntering: true,
        },
      });
    },
  );

  it('should stop following the mark once the page that used it is gone', async () => {
    // Arrange
    const results = mountResults();
    const { unmount } = renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));
    const block = selectFirstBlock(results);

    unmount();

    const mutated = awaitNextMutation();

    // Act
    getOption('Layers').remove();

    // Assert
    await mutated;
    expect({
      blocks: countBlocks(results),
      isVisible: readBlockStyle(block).isVisible,
    }).toStrictEqual({
      blocks: 0,
      isVisible: true,
    });
  });

  it('should take the block off a list that opened later once the page that used it is gone', async () => {
    // Arrange
    const { unmount } = renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));
    const mutated = awaitNextMutation();
    const toc = mountElement(createToc());

    await mutated;

    // Act
    unmount();

    // Assert
    expect(countBlocks(toc)).toBe(0);
  });

  it('should take the block off a list that leaves the page', async () => {
    // Arrange
    const versions = mountVersions();

    renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    const mutated = awaitNextMutation();

    // Act
    versions.remove();

    // Assert
    await mutated;
    expect(countBlocks(versions)).toBe(0);
  });

  it('should stop giving blocks once the page that used it is gone', async () => {
    // Arrange
    const { unmount } = renderHook(() => useGlide(GLIDE_LISTS_FIXTURE));

    unmount();

    const mutated = awaitNextMutation();

    // Act
    const versions = mountVersions();

    // Assert
    await mutated;
    expect(countBlocks(versions)).toBe(0);
  });
});
