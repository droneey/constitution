/** A panel given none is as wide as its content. */
enum PopoverWidth {
  Content = 'content',
  /** As wide as the trigger. */
  Anchor = 'anchor',
  /** As wide as the room beside the trigger, between the theme's least and greatest popup width. */
  Available = 'available',
}

/** A panel given none is centred on its trigger. */
enum PopoverAlign {
  Start = 'start',
  Center = 'center',
  End = 'end',
}

/** How a panel moves when it would overflow the viewport. A panel given none uses `Flip`. */
enum PopoverCollision {
  /** It moves to the opposite side or alignment, or to the other axis. */
  Flip = 'flip',
  /** It moves to the opposite side or alignment, never to the other axis. */
  KeepAxis = 'keep-axis',
  /** It moves to the opposite side only, keeping its axis and its alignment. */
  KeepAxisAndAlign = 'keep-axis-and-align',
}

/** A panel given none uses `Absolute`. */
enum PopoverPositionMethod {
  /** The panel scrolls with the page. */
  Absolute = 'absolute',
  /** The panel keeps its place in the viewport, for a trigger in a fixed or sticky bar. */
  Fixed = 'fixed',
}

export { PopoverAlign, PopoverCollision, PopoverPositionMethod, PopoverWidth };
