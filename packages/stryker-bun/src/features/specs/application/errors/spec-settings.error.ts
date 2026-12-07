enum SpecSettingsFailure {
  Missing = 'spec-settings-missing',
  Unparsable = 'spec-settings-unparsable',
  Malformed = 'spec-settings-malformed',
  TooLarge = 'spec-settings-too-large',
  TooDeep = 'spec-settings-too-deep',
}

type SpecSettingsDetails =
  | {
      readonly code: SpecSettingsFailure.Missing | SpecSettingsFailure.Unparsable;
      readonly fileName: string;
    }
  | {
      readonly code: SpecSettingsFailure.Malformed;
      readonly fileName: string;
      readonly problemPaths: readonly string[];
    }
  | {
      readonly code: SpecSettingsFailure.TooLarge;
      readonly fileName: string;
      readonly limitBytes: number;
    }
  | {
      readonly code: SpecSettingsFailure.TooDeep;
      readonly fileName: string;
      readonly limitLevels: number;
    };

class SpecSettingsError extends Error {
  public readonly details: SpecSettingsDetails;

  public constructor(details: SpecSettingsDetails, options?: ErrorOptions) {
    super(details.code, options);
    this.name = new.target.name;
    this.details = details;
  }
}

export type { SpecSettingsDetails };
export { SpecSettingsError, SpecSettingsFailure };
