---
title: '@just-web/log'
description: The logger of a just-web app, built on standard-log.
---

Every `justApp()` has `app.log`. It is built on [standard-log](https://github.com/unional/standard-log).
You normally install [`@just-web/app`](../app/), which includes this package.

## app.log

`emergency`, `alert`, `critical`, `error`, `warn`, `notice`, `info`, `debug`, `trace` and `planck`
log under the app name. The default level is `info`, so `debug` and below are dropped.

```ts
import { createMemoryLogReporter, justApp, logLevels } from '@just-web/app'

const reporter = createMemoryLogReporter()
const app = await justApp({ name: 'my-app', log: { logLevel: logLevels.debug, reporters: [reporter] } }).create()

app.log.debug('loading')
app.log.trace('too detailed')

console.log(reporter.getLogMessagesWithIdAndLevel().slice(1)) // => [ 'my-app (DEBUG) loading' ]
```

The `log` option takes `standard-log` options: `logLevel`, `reporters` (they replace the console reporter)
and `customLevels` (each name becomes a method on `app.log`).

The types of `justApp` do not accept custom levels. To have a typed method, compose the gizmos yourself
with `logGizmoFn<'audit'>`:

```ts
import { createMemoryLogReporter, incubate } from '@just-web/app'
import { idGizmoFn } from '@just-web/id'
import { logGizmoFn } from '@just-web/log'

const reporter = createMemoryLogReporter()
const app = await incubate()
	.with(idGizmoFn({ name: 'my-app' }))
	.with(logGizmoFn<'audit'>({ customLevels: { audit: 350 }, reporters: [reporter] }))
	.create()
app.log.audit('signed in')

console.log(reporter.getLogMessages()) // => [ 'signed in' ]
```

## getLogger and getNonConsoleLogger

```ts no-check
app.log.getLogger(id?: string, options?: LoggerOptions): Logger
app.log.getNonConsoleLogger(id: string, options?: LoggerOptions): Logger
```

`getLogger('player')` returns a logger named `<app>:player`; without an id, the app's own logger.
A non-console logger reaches the other reporters but never the console.

```ts
import { createMemoryLogReporter, justApp } from '@just-web/app'

const reporter = createMemoryLogReporter()
const app = await justApp({ name: 'my-app', log: { reporters: [reporter] } }).create()

app.log.getLogger('player').info('play')
app.log.getNonConsoleLogger('audit').info('saved')

console.log(reporter.getLogMessagesWithIdAndLevel().slice(1)) // => [ 'my-app:player (INFO) play', 'my-app:audit (INFO) saved' ]
```

## logGizmoFn

```ts no-check
logGizmoFn(options?: LogGizmoOptions)
```

The gizmo behind `app.log`. It requires the [id gizmo](../id/) and adds `{ log }`.

```ts
import { incubate } from '@just-web/app'
import { idGizmoFn } from '@just-web/id'
import { logGizmoFn } from '@just-web/log'

const app = await incubate().with(idGizmoFn({ name: 'my-app' })).with(logGizmoFn()).create()

console.log(typeof app.log.info) // => 'function'
```

## createPrefixedGetLogger and createPrefixedGetNonConsoleLogger

```ts no-check
createPrefixedGetLogger(app: LogGizmo, prefix: string): (id: string, options?) => Logger
createPrefixedGetNonConsoleLogger(app: LogGizmo, prefix: string): (id: string, options?) => Logger
```

A `getLogger` for one feature: names become `<app>:<prefix>:<id>`, or `<app>:<prefix>` for an empty id.

```ts
import { createMemoryLogReporter, createPrefixedGetLogger, createPrefixedGetNonConsoleLogger, justApp } from '@just-web/app'

const reporter = createMemoryLogReporter()
const app = await justApp({ name: 'my-app', log: { reporters: [reporter] } }).create()

createPrefixedGetLogger(app, 'player')('queue').info('add')
createPrefixedGetNonConsoleLogger(app, 'player')('').info('quiet')

console.log(reporter.getLogMessagesWithIdAndLevel().slice(1)) // => [ 'my-app:player:queue (INFO) add', 'my-app:player (INFO) quiet' ]
```

## Re-exports from standard-log

`createConsoleLogReporter`, `createMemoryLogReporter`, `createTimestampFormatter`, `formatLogLevel`,
`getLogger`, `logLevels`, `plainLogFormatter`, `suppressLogs`, `toConsoleMethod`, `toLogLevel`,
`toLogLevelName`, `toMessageWithLevel`, `InvalidId`, `StandardLogError` and their types.
They behave as documented by [standard-log](https://github.com/unional/standard-log).

## Testing

```ts no-check
import { logTestGizmoFn } from '@just-web/log/testing'

logTestGizmoFn(options?: LogTestGizmoOptions)
```

Like `logGizmoFn`, with level `debug` and `app.log.reporter`, a memory reporter. It is part of
[`justTestApp`](../../testing/).

```ts
import { incubate } from '@just-web/app'
import { idGizmoFn } from '@just-web/id'
import { logTestGizmoFn } from '@just-web/log/testing'

const app = await incubate().with(idGizmoFn({ name: 'my-app' })).with(logTestGizmoFn()).create()
app.log.info('hello')

console.log(app.log.reporter.getLogMessages()) // => [ 'hello' ]
```
