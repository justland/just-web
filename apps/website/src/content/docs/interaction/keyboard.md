---
title: keyboard, browser-keyboard and os
description: Declare key bindings, bind them in the browser, and tell macOS apart.
---

Three packages work together: `@just-web/keyboard` keeps the list of key bindings,
`@just-web/os` says whether the user is on macOS, and `@just-web/browser-keyboard`
binds the keys with [Mousetrap](https://craig.is/killing/mice) and runs the matching command.

```sh
npm install @just-web/app @just-web/commands @just-web/states @just-web/keyboard @just-web/os @just-web/browser-keyboard
```

## browserKeyboardGizmo

```ts no-check
browserKeyboardGizmo // requires keyboard, commands and os gizmos
```

It binds the contributions that exist when it is created, and those added later.
Needs a browser (or a DOM such as jsdom).

```ts dom
import { justApp } from '@just-web/app'
import { browserKeyboardGizmo } from '@just-web/browser-keyboard'
import { command, commandsGizmoFn } from '@just-web/commands'
import { keyboardGizmoFn } from '@just-web/keyboard'
import { osGizmo } from '@just-web/os'

const app = await justApp({ name: 'my-app' })
	.with(keyboardGizmoFn())
	.with(commandsGizmoFn())
	.with(osGizmo)
	.with(browserKeyboardGizmo)
	.create()

let saved = 0
command({ id: 'doc.save', key: 'ctrl+s', mac: 'cmd+s' }, () => {
	saved++
}).connect(app)

// press Ctrl+S, as a user would
document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 's', keyCode: 83, which: 83, ctrlKey: true, bubbles: true }))

console.log(saved) // => 1
```

- A matched key has its default browser action prevented.
- Mousetrap ignores keys typed into inputs, text areas and select boxes.
- When the contributions change, the gizmo calls `Mousetrap.reset()`, which also removes Mousetrap bindings your own code made.
- A key already bound is ignored with a warning.

## keyboardGizmoFn

```ts no-check
keyboardGizmoFn(options?: { keyBindingContributions?: { id: string; key?: string; mac?: string }[] })
```

Requires the log gizmo. Adds `app.keyboard.keyBindingContributions`, a
[registry](../../state/states/#createregistry) with `add(...bindings)`. A second binding for the same id is ignored with a warning.

```ts
import { justApp } from '@just-web/app'
import { keyboardGizmoFn } from '@just-web/keyboard'

const app = await justApp({ name: 'my-app' })
	.with(keyboardGizmoFn({ keyBindingContributions: [{ id: 'doc.save', key: 'ctrl+s', mac: 'cmd+s' }] }))
	.create()

app.keyboard.keyBindingContributions.add({ id: 'doc.open', key: 'ctrl+o' })
app.keyboard.keyBindingContributions.add({ id: 'doc.save', key: 'f2' })

console.log(app.keyboard.keyBindingContributions.keys()) // => [ 'doc.save', 'doc.open' ]
console.log(app.keyboard.keyBindingContributions.get()['doc.save']?.key) // => 'ctrl+s'
```

The id of a binding is the id of the command it runs.

## keyBindingRegistry

```ts no-check
keyBindingRegistry(app: LogGizmo, bindings?): KeyBindingContributionRegistry
```

The registry on its own, without the gizmo.

```ts
import { justApp } from '@just-web/app'
import { keyBindingRegistry } from '@just-web/keyboard'

const registry = keyBindingRegistry(await justApp({ name: 'my-app' }).create(), [{ id: 'a', key: 'a' }])

console.log(registry.keys()) // => [ 'a' ]
```

## formatKeyBinding

```ts no-check
formatKeyBinding(app: OSGizmo, binding): { id: string; key: string }
```

Picks the key to show for this system: `mac` (or else `key`) on macOS, `key` elsewhere.
For a binding with only `mac`, `key` is `undefined` outside macOS.

```ts
import { justApp } from '@just-web/app'
import { formatKeyBinding } from '@just-web/keyboard'
import { osTestGizmoFn } from '@just-web/os/testing'

const app = await justApp({ name: 'my-app' }).with(osTestGizmoFn({ isMac: () => true })).create()

console.log(formatKeyBinding(app, { id: 'doc.save', key: 'ctrl+s', mac: 'cmd+s' })) // => { id: 'doc.save', key: 'cmd+s' }
```

## osGizmo and isMac

```ts no-check
osGizmo // adds app.os
isMac(): boolean
```

`isMac` is `true` when the [platform](https://github.com/bestiejs/platform.js) library detects the `OS X` family.

```ts
import { justApp } from '@just-web/app'
import { isMac, osGizmo } from '@just-web/os'

const app = await justApp({ name: 'my-app' }).with(osGizmo).create()

console.log(app.os.isMac() === isMac()) // => true
```

## osTestGizmoFn

```ts no-check
import { osTestGizmoFn } from '@just-web/os/testing'

osTestGizmoFn(options?: { isMac?: () => boolean })
```

`app.os` with your own `isMac`.

```ts
import { justApp } from '@just-web/app'
import { osTestGizmoFn } from '@just-web/os/testing'

const app = await justApp({ name: 'my-app' }).with(osTestGizmoFn({ isMac: () => true })).create()

console.log(app.os.isMac()) // => true
```

## browserKeyboardGizmoTestApp

```ts no-check
import { browserKeyboardGizmoTestApp } from '@just-web/browser-keyboard/testing'

browserKeyboardGizmoTestApp(): Promise<app>
```

A test app with keyboard, commands, os and browser keyboard added.

```ts dom
import { browserKeyboardGizmoTestApp } from '@just-web/browser-keyboard/testing'

const app = await browserKeyboardGizmoTestApp()

console.log(Object.keys(app)) // => [ 'name', 'id', 'log', 'keyboard', 'commands', 'os' ]
```

## TypeScript note

With `skipLibCheck: false`, the type declarations of `@just-web/browser-keyboard` 11.0.1 report error `TS2344`.
