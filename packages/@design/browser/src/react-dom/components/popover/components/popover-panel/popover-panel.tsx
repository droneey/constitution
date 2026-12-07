import type { ComponentPropsWithRef, ReactElement } from 'react';

import type { PopoverPositionerProps } from '@base-ui/react/popover';
import { Popover as BasePopover } from '@base-ui/react/popover';

import { spacePopupOffset } from '#/theme';

import {
  PopoverAlign,
  PopoverCollision,
  PopoverPositionMethod,
  PopoverWidth,
} from '../../popover.constants';

// Why: a caller names how the panel turns; Base UI's shape of it stays in the adapter.
// Stryker disable next-line ObjectLiteral: the panel turns only when it would overflow the viewport, which a document without layout never reports
const COLLISION_AVOIDANCES = {
  // Stryker disable next-line ObjectLiteral: as above
  [PopoverCollision.Flip]: {
    // Stryker disable next-line StringLiteral: as above
    fallbackAxisSide: 'end',
  },
  // Stryker disable next-line ObjectLiteral: as above
  [PopoverCollision.KeepAxis]: {
    // Stryker disable next-line StringLiteral: as above
    fallbackAxisSide: 'none',
  },
  // Stryker disable next-line ObjectLiteral: as above
  [PopoverCollision.KeepAxisAndAlign]: {
    // Stryker disable next-line StringLiteral: as above
    align: 'none',
    // Stryker disable next-line StringLiteral: as above
    fallbackAxisSide: 'none',
  },
} as const satisfies Readonly<
  Record<PopoverCollision, NonNullable<PopoverPositionerProps['collisionAvoidance']>>
>;

interface PopoverPanelProps extends ComponentPropsWithRef<'div'> {
  readonly align?: PopoverAlign;
  readonly collision?: PopoverCollision;
  readonly positionMethod?: PopoverPositionMethod;
  readonly width?: PopoverWidth;
}

function PopoverPanel({
  align = PopoverAlign.Center,
  collision = PopoverCollision.Flip,
  positionMethod = PopoverPositionMethod.Absolute,
  width = PopoverWidth.Content,
  ...props
}: PopoverPanelProps): ReactElement {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        align={align}
        collisionAvoidance={COLLISION_AVOIDANCES[collision]}
        data-popover-positioner=''
        positionMethod={positionMethod}
        sideOffset={spacePopupOffset}
      >
        <BasePopover.Popup
          data-popover-panel=''
          data-width={width}
          {...props}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export { PopoverPanel };
