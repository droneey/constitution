enum HookEvent {
  Written = 'written',
}

/** The command a unit's declaration runs in its folder at each event, none where it names none. */
interface UnitHooks {
  readonly written: string | undefined;
}

const hookEvents: ReadonlySet<string> = new Set(Object.values(HookEvent));

const UnitHooks = {
  checkIsEvent: (event: string): event is HookEvent => hookEvents.has(event),
  none: {
    written: undefined,
  } satisfies UnitHooks,
};

export { HookEvent, UnitHooks };
