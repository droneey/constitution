enum HookEvent {
  PresetsWritten = 'presets-written',
}

/** The command a unit's declaration runs in its folder at each event, none where it names none. */
interface UnitHooks {
  readonly presetsWritten: string | undefined;
}

const hookEvents: ReadonlySet<string> = new Set(Object.values(HookEvent));

const UnitHooks = {
  checkIsEvent: (event: string): event is HookEvent => hookEvents.has(event),
  none: {
    presetsWritten: undefined,
  } satisfies UnitHooks,
};

export { HookEvent, UnitHooks };
