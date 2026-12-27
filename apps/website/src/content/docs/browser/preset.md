---
title: '@just-web/presets-browser'
description: The browser, fetch, browser preferences and history gizmos in one.
---

One gizmo that adds [`browser` and `fetch`](../browser/), [`preferences`](../../state/preferences/#browserpreferencesgizmo)
in `localStorage`, and [`history`](../navigation/).

```sh
npm install @just-web/app @just-web/commands @just-web/presets-browser history
```

## presetsBrowserGizmoFn

```ts no-check
presetsBrowserGizmoFn(options?: { browser?: BrowserGizmoOptions; history?: { history: History } })
```

Requires the commands gizmo; keyboard is optional. Add commands first.

```ts dom
import { justApp } from '@just-web/app'
import { commandsGizmoFn } from '@just-web/commands'
import { presetsBrowserGizmoFn } from '@just-web/presets-browser'

const app = await justApp({ name: 'my-app' }).with(commandsGizmoFn()).with(presetsBrowserGizmoFn()).create()

console.log(Object.keys(app)) // => [ 'name', 'id', 'log', 'commands', 'browser', 'fetch', 'preferences', 'history' ]
```

`incubate.cleanup(app)` does not remove the window error listener that the preset added.

The package re-exports the types `BrowserGizmo`, `BrowserGizmoOptions`, `ErrorStore`, `ReadonlyErrorStore`,
`Fetch`, `History`, `BrowserHistory`, `HistoryGizmo` and `HistoryGizmoOptions`, and adds `PresetsBrowserGizmo`
and `PresetsBrowserGizmoOptions`.

## presetsBrowserTestGizmoFn

```ts no-check
import { presetsBrowserTestGizmoFn } from '@just-web/presets-browser/testing'

presetsBrowserTestGizmoFn(options?: { browser?: BrowserTestGizmoOptions; history?: { history: History } })
```

The same, with [test browser options](../browser/#testing) and a memory history by default.
It still needs a DOM. The entry re-exports the browser, browser-preferences and history testing entries.

```ts dom
import { justApp } from '@just-web/app'
import { commandsGizmoFn } from '@just-web/commands'
import { presetsBrowserTestGizmoFn, stubStorage } from '@just-web/presets-browser/testing'

const localStorage = stubStorage()
const app = await justApp({ name: 'my-app' })
	.with(commandsGizmoFn())
	.with(presetsBrowserTestGizmoFn({ browser: { localStorage } }))
	.create()
app.history.push('/a')

console.log(app.history.location.pathname) // => '/a'
console.log(window.location.pathname) // => '/'
```
