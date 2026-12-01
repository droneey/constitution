---
level: must
fact-type: code-runs-work
about:
  role: runner
  concept: server
with: []
tightens: server-stop-waits-out-its-pause-for-routing
---

Every Nest **server** enables `app.enableShutdownHooks()` and waits out its **pause for routing** in `beforeApplicationShutdown`. It closes its pools and **clients** in `onApplicationShutdown`, never earlier.

## Why

Nest runs no hook on `SIGTERM` until shutdown hooks are enabled, and it closes its connections after `beforeApplicationShutdown` and before `onApplicationShutdown` — NestJS lifecycle events.

## Examples

```ts title="Avoid"
// src/main.ts
const app = await NestFactory.create(RootModule);

await app.listen(config.port);

// src/root/providers/database-pool.ts
@Injectable()
export class DatabasePool implements OnModuleDestroy {
  readonly pool: Pool;

  constructor(@Inject(DATABASE_CONFIG) config: DatabaseConfig) {
    this.pool = new Pool({ connectionString: config.databaseUrl });
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
```

```ts title="Prefer"
// src/main.ts
const app = await NestFactory.create(RootModule);

app.enableShutdownHooks();
await app.listen(config.port);

// src/root/providers/database-pool.ts
@Injectable()
export class DatabasePool implements OnApplicationShutdown {
  readonly pool: Pool;

  constructor(@Inject(DATABASE_CONFIG) config: DatabaseConfig) {
    this.pool = new Pool({ connectionString: config.databaseUrl });
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
```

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
