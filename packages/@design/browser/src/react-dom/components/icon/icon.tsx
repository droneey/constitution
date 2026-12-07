import type { ComponentPropsWithRef, ReactElement } from 'react';

import type { IconName } from './icon.constants';
import { iconGlyphs } from './icon.constants';

interface IconProps
  extends Omit<ComponentPropsWithRef<'svg'>, 'aria-hidden' | 'aria-label' | 'children' | 'role'> {
  readonly label?: string;
  readonly name: IconName;
}

/**
 * Draws the icon in the current text colour at the theme's icon size. Without a `label` it is
 * hidden from assistive technology; with one it is an image of that name.
 */
function Icon({ label, name, ...props }: IconProps): ReactElement {
  const Glyph = iconGlyphs[name];

  return (
    <Glyph
      {...(label === undefined
        ? // Stryker disable next-line ObjectLiteral: lucide hides an unlabelled icon itself; the adapter hides it whatever pack draws it
          {
            'aria-hidden': true,
          }
        : {
            'aria-label': label,
            role: 'img',
          })}
      data-icon=''
      {...props}
    />
  );
}

export { Icon };
