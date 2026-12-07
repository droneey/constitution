import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronsUpDown,
  Landmark,
  Tag,
  TextIcon,
} from 'lucide-react';

/** Each name says what its icon means, not what it draws, so the glyph behind a name may change. */
enum IconName {
  Expand = 'expand',
  Forward = 'forward',
  Home = 'home',
  Page = 'page',
  Selected = 'selected',
  Switch = 'switch',
  Version = 'version',
}

const iconGlyphs = {
  [IconName.Expand]: ChevronDown,
  [IconName.Forward]: ArrowRight,
  [IconName.Home]: Landmark,
  [IconName.Page]: TextIcon,
  [IconName.Selected]: Check,
  [IconName.Switch]: ChevronsUpDown,
  [IconName.Version]: Tag,
} satisfies Record<IconName, LucideIcon>;

export { IconName, iconGlyphs };
