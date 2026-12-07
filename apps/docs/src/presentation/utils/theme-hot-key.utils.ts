// Why: a modifier, so a key typed for a screen reader or a speech command never switches the theme.
export const checkIsThemeHotKey = (event: KeyboardEvent): boolean =>
  event.altKey && event.shiftKey && event.code === 'KeyD';
