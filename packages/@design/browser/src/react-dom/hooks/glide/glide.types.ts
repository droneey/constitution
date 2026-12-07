interface GlideList {
  readonly filledRowSelector?: string;
  readonly markAttribute?: string;
  readonly rowSelector: string;
}

/**
 * Each key is the selector that finds a list. The block glides between the rows `rowSelector`
 * finds and fades out over those `filledRowSelector` finds. Given `markAttribute`, it follows the
 * row the list marks with that attribute instead of the pointer and the keyboard focus.
 */
type GlideLists = Readonly<Record<string, GlideList>>;

export type { GlideList, GlideLists };
