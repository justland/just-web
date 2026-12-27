---
title: '@just-web/preferences and @just-web/browser-preferences'
description: Read and write user preferences, in memory or in localStorage.
---

`@just-web/preferences` defines `app.preferences`. An implementation decides where the values live:

- `memoryPreferencesGizmo`, in this package: in memory, lost when the process ends.
- `browserPreferencesGizmo`, in `@just-web/browser-preferences`: in `localStorage`.

Both use [commands](../../interaction/commands/), so add the commands gizmo first.

```sh
npm install @just-web/app @just-web/commands @just-web/preferences
```

## app.preferences

```ts no-check
get(key: string, defaultValue?: string): string | undefined
set(key: string, value: string | undefined | ((current) => string | undefined)): void
clearAll(): void
createStore<T>(key: string, defaultValue?: T): { get(): T | undefined; set(value): void }
```

`set(key, undefined)` removes the preference. Values are strings; `createStore` stores any JSON value under one key.
Pass the type argument, as in `createStore<number>`: otherwise a default of `5` types the store as `5`.

## memoryPreferencesGizmo

```ts no-check
memoryPreferencesGizmo // requires commands; keyboard is optional
```

```ts
import { justApp } from '@just-web/app'
import { commandsGizmoFn } from '@just-web/commands'
import { memoryPreferencesGizmo } from '@just-web/preferences'

const app = await justApp({ name: 'my-app' }).with(commandsGizmoFn()).with(memoryPreferencesGizmo).create()
const { preferences } = app

console.log(preferences.get('theme', 'light')) // => 'light'
preferences.set('theme', 'dark')
preferences.set('theme', current => `${current} blue`)
console.log(preferences.get('theme')) // => 'dark blue'
preferences.set('theme', undefined)
console.log(preferences.get('theme')) // => undefined

const volume = preferences.createStore<number>('volume', 5)
console.log(volume.get()) // => 5
volume.set(7)
volume.set(current => (current ?? 0) + 1)
console.log(volume.get()) // => 8

preferences.clearAll()
console.log(volume.get()) // => 5
```

**In a `createStore` updater, return the new value. Do not mutate the argument.**
A mutating updater does not save the change. When nothing is stored yet, it also mutates the default value you passed in.

```ts
import { justApp } from '@just-web/app'
import { commandsGizmoFn } from '@just-web/commands'
import { memoryPreferencesGizmo } from '@just-web/preferences'

const app = await justApp({ name: 'my-app' }).with(commandsGizmoFn()).with(memoryPreferencesGizmo).create()

const size = app.preferences.createStore('size', { width: 1 })
size.set({ width: 2 })
size.set(draft => {
	draft!.width = 3
})

console.log(size.get()) // => { width: 2 }
```

## browserPreferencesGizmo

```sh
npm install @just-web/app @just-web/browser @just-web/browser-preferences @just-web/commands
```

```ts no-check
browserPreferencesGizmo // requires commands and the browser gizmo; keyboard is optional
```

Stored in `localStorage` under `<app name>:<key>`, Base64 encoded. Base64 is not encryption, so store no secrets.
`clearAll` removes only this app's keys.

```ts dom
import { justApp } from '@just-web/app'
import { browserGizmoFn } from '@just-web/browser'
import { browserPreferencesGizmo } from '@just-web/browser-preferences'
import { commandsGizmoFn } from '@just-web/commands'

const app = await justApp({ name: 'my-app' })
	.with(commandsGizmoFn())
	.with(browserGizmoFn())
	.with(browserPreferencesGizmo)
	.create()

app.preferences.set('theme', 'dark')

console.log(app.preferences.get('theme')) // => 'dark'
console.log(localStorage.getItem('my-app:theme')) // => 'ZGFyaw=='

app.preferences.clearAll()
console.log(localStorage.getItem('my-app:theme')) // => null
```

## One implementation per page

The commands behind `app.preferences` are module-wide. If two apps in the same JavaScript realm add an
implementation, both read and write through the one created last.

```ts
import { justApp } from '@just-web/app'
import { commandsGizmoFn } from '@just-web/commands'
import { memoryPreferencesGizmo } from '@just-web/preferences'

const create = (name: string) =>
	justApp({ name }).with(commandsGizmoFn()).with(memoryPreferencesGizmo).create()

const first = await create('first')
const second = await create('second')
first.preferences.set('owner', 'first')

console.log(second.preferences.get('owner')) // => 'first'
```

## preferencesGizmo and the commands

```ts no-check
preferencesGizmo // the app.preferences API with no storage
getUserPreference(key, defaultValue?)
setUserPreference(key, value)
clearAllUserPreferences()
```

To write your own implementation, connect the three commands and add `preferencesGizmo`.
With no implementation, the calls log an error and `get` returns `undefined`.

```ts
import { justApp } from '@just-web/app'
import { commandsGizmoFn } from '@just-web/commands'
import { clearAllUserPreferences, getUserPreference, preferencesGizmo, setUserPreference } from '@just-web/preferences'

const app = await justApp({ name: 'my-app' }).with(commandsGizmoFn()).create()

const data = new Map<string, string>()
getUserPreference.connect(app, (key, fallback) => data.get(key) ?? fallback)
setUserPreference.connect(app, (key, value) => {
	if (typeof value === 'string') data.set(key, value)
	else data.delete(key)
})
clearAllUserPreferences.connect(app, () => data.clear())

const { preferences } = await justApp({ name: 'my-app' }).with(commandsGizmoFn()).with(preferencesGizmo).create()
preferences.set('theme', 'dark')

console.log(data.get('theme')) // => 'dark'
console.log(getUserPreference('theme')) // => 'dark'
```

This sketch ignores the function form of `value`.

## Testing

```ts no-check
import { setupMemoryPreferencesTestApp } from '@just-web/preferences/testing'
import { browserPreferencesGizmoTestApp } from '@just-web/browser-preferences/testing'

setupMemoryPreferencesTestApp(): Promise<app>
browserPreferencesGizmoTestApp(options?: { name?, log?, browser?: BrowserTestGizmoOptions }): Promise<app>
```

Each resolves to a test app with keyboard, commands and preferences added.
The browser one also re-exports [`@just-web/browser/testing`](../../browser/browser/#testing).

```ts
import { setupMemoryPreferencesTestApp } from '@just-web/preferences/testing'

const app = await setupMemoryPreferencesTestApp()
app.preferences.set('a', 'b')

console.log(app.preferences.get('a')) // => 'b'
```

```ts dom
import { browserPreferencesGizmoTestApp, stubStorage } from '@just-web/browser-preferences/testing'

const localStorage = stubStorage()
const app = await browserPreferencesGizmoTestApp({ name: 'test', browser: { localStorage } })
app.preferences.set('a', 'b')

console.log(localStorage.getItem('test:a')) // => 'Yg=='
```
