---
level: must
fact-type: code-registers-code
about: {role: registrar, concept: composition-root}
with: []
tightens: root-alone-configures-logging
---

Only the **composition root**, ${parameter.composition-root}/, configures pino. It creates the one instance with its `mixin`, its destination and, as its `hooks.streamWrite`, the mask of ${parameter.libs}/, which masks each serialized line.

## Why

Every option that makes the pipeline is an option of the instance, so code elsewhere that creates one configures logging behind the root's back, and the mask reaches the line pino writes only through that option.

## Examples

```ts title="Avoid"
// src/libs/logging/logger.ts
import pino from 'pino';

export const logger = pino({ level: 'info' });
```

```ts title="Prefer"
// src/root/logger.ts
import pino from 'pino';
import { maskLine } from '../libs/masking';
import { mixInTraceId } from '../libs/tracing';

export const createLogger = (config: LoggingConfig): Logger =>
  pino({ level: config.level, mixin: mixInTraceId, hooks: { streamWrite: maskLine } });
```
