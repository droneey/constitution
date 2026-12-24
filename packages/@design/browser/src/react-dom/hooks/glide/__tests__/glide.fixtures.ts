import { screen, within } from '@testing-library/react';

import { GLIDE_TEST_ID } from '../glide.constants';
import type { GlideLists } from '../glide.types';

const GLIDE_LISTS_FIXTURE = {
  "nav[aria-label='Versions']": {
    rowSelector: 'a',
    filledRowSelector: "[aria-current='page']",
  },
  '[data-toc-list]': {
    rowSelector: 'a',
  },
  '#search-list': {
    rowSelector: "[role='option']",
    markAttribute: 'aria-selected',
  },
  "[role='menu']": {
    rowSelector: ":is([role='menuitem'], [role='menuitemradio']):not([role='group'] *)",
    markAttribute: 'data-highlighted',
  },
  "[role='group']:has(> [role='menuitemradio'])": {
    rowSelector: "[role='menuitemradio']",
    markAttribute: 'data-highlighted',
    filledRowSelector: "[aria-checked='true']",
  },
} as const satisfies GlideLists;

interface BlockPlacement {
  readonly height: string;
  readonly translate: string;
  readonly width: string;
}

interface BlockStyle extends BlockPlacement {
  readonly isEntering: boolean;
  readonly isVisible: boolean;
}

const ROW_WIDTH_PX = 100;
const ROW_HEIGHT_PX = 32;

const createElement = (
  tag: string,
  attributes: Readonly<Record<string, string>> = {},
  ...children: readonly (Element | string)[]
): HTMLElement => {
  const element = document.createElement(tag);

  for (const [attributeName, attributeValue] of Object.entries(attributes)) {
    element.setAttribute(attributeName, attributeValue);
  }

  element.append(...children);

  return element;
};

const mountElement = (element: HTMLElement): HTMLElement => {
  document.body.append(element);

  return element;
};

const createLink = (text: string, attributes: Readonly<Record<string, string>> = {}): HTMLElement =>
  createElement(
    'a',
    {
      href: `#${text}`,
      ...attributes,
    },
    text,
  );

const createToc = (row = createLink('Layers')): HTMLElement =>
  createElement(
    'div',
    {
      'data-toc-list': '',
    },
    row,
  );

const getLink = (name: string): HTMLElement =>
  screen.getByRole('link', {
    name,
  });

const getOption = (name: string): HTMLElement =>
  screen.getByRole('option', {
    name,
  });

// Why: the simulated page never computes a layout.
const layOut = (element: Element, leftPx: number, topPx: number): void => {
  Object.defineProperties(element, {
    offsetLeft: {
      configurable: true,
      value: leftPx,
    },
    offsetTop: {
      configurable: true,
      value: topPx,
    },
    offsetWidth: {
      configurable: true,
      value: ROW_WIDTH_PX,
    },
    offsetHeight: {
      configurable: true,
      value: ROW_HEIGHT_PX,
    },
    offsetParent: {
      configurable: true,
      value: element.parentElement,
    },
  });
};

const createPlacement = (translate: string): BlockPlacement => ({
  translate,
  width: `calc(${ROW_WIDTH_PX}px - 2 * var(--glide-inset))`,
  height: `calc(${ROW_HEIGHT_PX}px - 2 * var(--glide-inset))`,
});

const mountVersions = (style = ''): HTMLElement => {
  const versions = mountElement(
    createElement(
      'nav',
      {
        'aria-label': 'Versions',
        style,
      },
      createLink('v1', {
        'aria-current': 'page',
      }),
      createLink('v2'),
      createLink('v3'),
      createElement('button', {}, 'More versions'),
      createElement('span', {}, 'Versions of the Constitution'),
    ),
  );

  layOut(versions, 500, 500);
  layOut(getLink('v2'), 4, 36);

  return versions;
};

const mountResults = (): HTMLElement => {
  const results = mountElement(
    createElement(
      'div',
      {
        id: 'search-list',
        role: 'listbox',
      },
      createElement(
        'div',
        {
          role: 'option',
          'aria-selected': 'false',
        },
        'Placement',
      ),
      createElement(
        'div',
        {
          role: 'option',
          'aria-selected': 'true',
        },
        'Layers',
      ),
    ),
  );

  layOut(getOption('Placement'), 0, 0);
  layOut(getOption('Layers'), 0, 40);

  return results;
};

const listOwnBlocks = (list: HTMLElement): HTMLElement[] =>
  within(list)
    .queryAllByTestId(GLIDE_TEST_ID)
    .filter((block) => block.parentElement === list);

const selectFirstBlock = (list: HTMLElement): HTMLElement => {
  const [block] = listOwnBlocks(list);

  if (block === undefined) {
    throw new Error('the list holds no block of its own');
  }

  return block;
};

const countBlocks = (list: HTMLElement): number => listOwnBlocks(list).length;

const readPlacement = (block: HTMLElement): BlockPlacement => ({
  translate: block.style.translate,
  width: block.style.width,
  height: block.style.height,
});

const readBlockStyle = (block: HTMLElement): BlockStyle => ({
  ...readPlacement(block),
  isVisible: block.hasAttribute('data-visible'),
  isEntering: block.hasAttribute('data-entering'),
});

const UNTOUCHED_BLOCK_FIXTURE = {
  translate: '',
  width: '',
  height: '',
  isVisible: false,
  isEntering: false,
} as const satisfies BlockStyle;

// Why: userEvent always targets an element, so it never sends a pointer over a row's text.
const pointOverText = (row: HTMLElement): void => {
  const [text] = row.childNodes;

  if (text === undefined) {
    throw new Error('the row holds no text');
  }

  text.dispatchEvent(
    new PointerEvent('pointerover', {
      bubbles: true,
      pointerType: 'mouse',
    }),
  );
};

// Why: userEvent never gives a focus that arrives unshown, as a click's does: the simulated page
// shows every focus as the keyboard's.
const focusUnshown = (element: HTMLElement): void => {
  element.dispatchEvent(
    new FocusEvent('focusin', {
      bubbles: true,
    }),
  );
};

// Why: the simulated page never tracks `:hover`.
const holdPointerOver = (element: HTMLElement): void => {
  const matches = element.matches.bind(element);

  Object.defineProperty(element, 'matches', {
    value: (selector: string): boolean => selector === ':hover' || matches(selector),
  });
};

const awaitNextMutation = (): Promise<void> =>
  new Promise((resolve) => {
    const watcher = new MutationObserver(() => {
      watcher.disconnect();
      resolve();
    });

    watcher.observe(document.body, {
      childList: true,
      subtree: true,
    });
  });

export {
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
};
