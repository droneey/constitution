---
level: must
fact-type: code-runs-work
about: {role: runner, concept: server}
with: []
tightens: server-stop-waits-out-its-pause-for-routing
---

Every Nest **server** waits out its **pause for routing** in a `beforeApplicationShutdown` hook, which Nest awaits before it closes its connections.

## Why

Nest closes its connections once its `beforeApplicationShutdown` hooks complete, so a server that awaits no pause there refuses the requests its routers still send it (NestJS, lifecycle events).

## Examples

```ts title="Avoid"
@Injectable()
export class Readiness implements OnModuleDestroy {
  isReady = true;

  onModuleDestroy(): void {
    this.isReady = false;
  }
}
```

```ts title="Prefer"
@Injectable()
export class Readiness implements BeforeApplicationShutdown {
  isReady = true;

  constructor(@Inject(SHUTDOWN_CONFIG) private readonly config: ShutdownConfig) {}

  async beforeApplicationShutdown(): Promise<void> {
    this.isReady = false;
    await setTimeout(this.config.routingPauseMs);
  }
}
```
