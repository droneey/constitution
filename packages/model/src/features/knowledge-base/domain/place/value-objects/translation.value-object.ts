/** What {@link PlaceTranslation} tells: no place or a regex. */
enum TranslationStatus {
  NoPlace = 'no-place',
  Translated = 'translated',
}

/** A `!regex` place translated: the value is no place, or the regex a tool reads. */
type PlaceTranslation =
  | {
      readonly status: TranslationStatus.NoPlace;
    }
  | {
      readonly regex: string;
      readonly status: TranslationStatus.Translated;
    };

type WrittenPlace = Exclude<
  PlaceTranslation,
  {
    readonly status: TranslationStatus.NoPlace;
  }
>;

export type { PlaceTranslation, WrittenPlace };
export { TranslationStatus };
