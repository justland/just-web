---
title: '@just-web/commands'
description: Name the actions of an app, and let any part of it run them.
---

A command is a function with an id. One part of an app can declare it, another can implement it,
and anything holding the app can run it by id. A contribution (title, description, category, icon) describes
it for a UI such as a command palette. This package renders no palette.

```sh
npm install @just-web/app @just-web/commands @just-web/states @just-web/keyboard
```

## commandsGizmoFn

```ts no-check
commandsGizmoFn(options?: { contributions?: CommandContribution[]; handlers?: Record<string, Function> })
```

Requires the log gizmo; the keyboard gizmo is optional. Adds `app.commands`:

| Member | What it does |
| --- | --- |
| `handlers.register(id, handler)` | set the handler; a second one replaces the first and logs a notice |
| `handlers.invoke(id, ...args)` | run it and return its result; an unknown id logs an error and returns `undefined` |
| `handlers.has(id)`, `handlers.keys()` | look up registrations |
| `contributions` | a [registry](../../state/states/#createregistry) with `add(...entries)`; a duplicate id is ignored and logs an error |
| `showCommandPalette` | see [showCommandPalette](#showcommandpalette) |

```ts
import { justApp } from '@just-web/app'
import { commandsGizmoFn } from '@just-web/commands'

const app = await justApp({ name: 'my-app' })
	.with(commandsGizmoFn({ handlers: { 'math.double': (n: number) => n * 2 } }))
	.create()

console.log(app.commands.handlers.invoke('math.double', 21)) // => 42
console.log(app.commands.handlers.keys()) // => [ 'math.double' ]
```

## command

```ts no-check
command<F>(id: string, handler?: F): Command<F>
command<F>(info: { id, title?, description?, category?, icon?, commandPalette?: false, key?, mac? }, handler?: F): Command<F>
```

Returns a callable command with `connect(app, handler?)` and `defineHandler(handler)`.

- Before `connect`, calling it runs its own handler, or logs an error when it has none.
- `connect` registers the handler. With the object form it also adds the contribution,
  and the [key binding](../keyboard/) when `key` or `mac` is set and the app has the keyboard gizmo.
- After `connect`, calling it goes through `app.commands.handlers.invoke`.

```ts
import { justApp } from '@just-web/app'
import { command, commandsGizmoFn } from '@just-web/commands'

const greet = command<(who: string) => string>({ id: 'demo.greet', title: 'Greet' })
greet.defineHandler(who => `hi ${who}`)

const app = await justApp({ name: 'my-app' }).with(commandsGizmoFn()).create()
greet.connect(app)

console.log(greet('Ann')) // => 'hi Ann'
console.log(app.commands.handlers.invoke('demo.greet', 'Bo')) // => 'hi Bo'
console.log(app.commands.contributions.get()['demo.greet']?.title) // => 'Greet'
```

Give the handler before `connect` returns, through `command`, `defineHandler` or `connect` itself.
`connect` without one registers nothing, and calling `defineHandler` afterwards does not register it.

A command object keeps the app it was last connected to, so share one command between several apps with care.

## formatCommand

```ts no-check
formatCommand(contribution): { id: string; title: string; description: string | undefined }
```

Fills in a missing `title` from the part of the id after the first `.`, in sentence case.
The id needs a `.`: without one the title comes out as the last letter of the id.

```ts
import { formatCommand } from '@just-web/commands'

console.log(formatCommand({ id: 'song.playNext' })) // => { id: 'song.playNext', title: 'Play next', description: undefined }
console.log(formatCommand({ id: 'save' }).title) // => 'E'
```

## showCommandPalette

```ts no-check
showCommandPalette // Command with id 'just-web.showCommandPalette', key ctrl+k, mac cmd+k
```

A declaration for a UI package to implement. Nothing here connects it, so no key is bound and calling it
logs an error until you connect a handler.

```ts
import { justApp } from '@just-web/app'
import { commandsGizmoFn, showCommandPalette } from '@just-web/commands'

const app = await justApp({ name: 'my-app' }).with(commandsGizmoFn()).create()
showCommandPalette.connect(app, () => console.log('open the palette'))

console.log(app.commands.handlers.has('just-web.showCommandPalette')) // => true
app.commands.showCommandPalette()
```

The package also exports the types `Command`, `CommandContribution`, `CommandHandler`,
`ContributionRegistry`, `HandlerRegistry`, `CommandsGizmo` and `CommandsGizmoOptions`.
