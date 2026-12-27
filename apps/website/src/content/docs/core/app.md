---
title: '@just-web/app'
description: justApp creates an application with a name, an id and a logger.
---

The entry point of a just-web application. It adds the [id](../id/) and [log](../log/) gizmos for you.

```sh
npm install @just-web/app
```

## justApp

```ts no-check
justApp(options: { name: string; log?: LogGizmoOptions }): GizmoIncubator<IdGizmo & LogGizmo>
```

Returns an [incubator](../../gizmos/#incubate). `create()` resolves to an app with `name`, `id` and `log`,
plus whatever your gizmos add, and logs `created (id: …)` at info level.

```ts
import { createMemoryLogReporter, justApp } from '@just-web/app'

const reporter = createMemoryLogReporter()
const app = await justApp({ name: 'my-app', log: { reporters: [reporter] } }).create()

console.log(app.name) // => 'my-app'
console.log(typeof app.id) // => 'string'
console.log(reporter.getLogMessagesWithIdAndLevel().map(m => m.replace(app.id, '…'))) // => [ 'my-app (INFO) created (id: …)' ]
```

`create(start)` runs `start(app)` before the `created` message.

`name` is required by the types only. Without a `reporters` option, messages go to the console.

## justApp.Infer

```ts no-check
justApp.Infer<typeof incubator>
```

The type of the app the incubator creates.

```ts
import { justApp } from '@just-web/app'

const incubator = justApp({ name: 'my-app' }).merge({ theme: 'dark' })
type App = justApp.Infer<typeof incubator>

const theme = (app: App) => app.theme

console.log(theme(await incubator.create())) // => 'dark'
```

`JustApp` is the type of an app with no extra gizmos, and `JustAppOptions` the type of the argument.

## Re-exports

| From | What |
| --- | --- |
| `@unional/gizmo` | `define`, `incubate` and the gizmo types; see [Gizmos](../../gizmos/) |
| `standard-log` | logger functions and types; see [log](../log/#re-exports-from-standard-log) |
| `iso-error` | everything [`iso-error`](https://github.com/cyberuni/iso-error) exports, such as `IsoError` and `ModuleError` |

```ts
import { ModuleError } from '@just-web/app'

const error = new ModuleError('my-app', 'song not found')

console.log(error.module) // => 'my-app'
console.log(error.message) // => 'song not found'
```

## @just-web/app/testing

[`justTestApp`](../../testing/) and the testing entries of the id, log and gizmo packages.
