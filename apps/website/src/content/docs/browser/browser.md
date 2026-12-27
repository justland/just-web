---
title: '@just-web/browser'
description: Browser storage, navigator, location, fetch and uncaught errors, as part of the app.
---

Puts the browser objects your code needs on the app, so a test can replace them, and collects uncaught errors.

```sh
npm install @just-web/app @just-web/states @just-web/browser
```

**It can only be imported where `window` and storage exist.** Importing it in plain Node.js throws a `ReferenceError`.
The examples here ran under jsdom.

## browserGizmoFn

```ts no-check
browserGizmoFn(options?: { preventDefault?: boolean; fetch?: Fetch })
```

Requires the log gizmo. Adds:

- `browser.sessionStorage`, `browser.localStorage`, `browser.navigator`, `browser.location`
- `browser.errors`: `get()` and `onChange()` over the uncaught errors since the gizmo was created
- `fetch`: `options.fetch`, else the `fetch` a previous gizmo added, else the global one

```ts dom
import { justApp } from '@just-web/app'
import { browserGizmoFn } from '@just-web/browser'

const app = await justApp({ name: 'my-app' }).with(browserGizmoFn({ preventDefault: true })).create()

window.dispatchEvent(new ErrorEvent('error', { message: 'boom', lineno: 3, error: new Error('boom'), cancelable: true }))

const [error] = app.browser.errors.get()
console.log(error?.name) // => 'BrowserError'
console.log(error?.message) // => 'boom'
console.log(app.browser.localStorage === localStorage) // => true
```

Each caught error is also logged. `preventDefault: true` stops the browser's default handling of it.
`incubate.cleanup(app)` removes the error listener.

## BrowserError and JustWebBrowserError

```ts no-check
new JustWebBrowserError(message: string, options?)
new BrowserError(event: string | Event, source?, lineno?, colno?, cause?: Error)
```

`BrowserError` extends `JustWebBrowserError`, an [`IsoError`](https://github.com/cyberuni/iso-error) of module `@just-web/browser`.

```ts dom
import { BrowserError, JustWebBrowserError } from '@just-web/browser'

const error = new BrowserError('boom', 'app.js', 3, 7)

console.log(error instanceof JustWebBrowserError) // => true
console.log(error.module) // => '@just-web/browser'
console.log(error.source) // => 'app.js'
```

The package also exports the types `BrowserGizmo`, `BrowserGizmoOptions`, `ErrorStore`,
`ReadonlyErrorStore`, `Fetch` and `FetchGizmo`.

## Testing

```ts no-check
import { ... } from '@just-web/browser/testing'

browserTestGizmoFn(options?: browserGizmoFn options & { sessionStorage?, localStorage?, navigator?, location? })
stubStorage(): Storage                         // an in-memory Storage
stubLocalStorage(stub: Partial<Storage>): Storage
stubSessionStorage(stub: Partial<Storage>): Storage
throwBrowserError(error?, timeout = 100): Promise<unknown>
```

`browserTestGizmoFn` is `browserGizmoFn` with the objects you pass in place of the real ones.
`stubLocalStorage` and `stubSessionStorage` wrap the real storage and override the members you give.
`throwBrowserError` throws from a timer and resolves after `timeout` milliseconds.
The entry also re-exports `fetchTestGizmoFn` and the errors.

```ts dom
import { justApp } from '@just-web/app'
import { browserTestGizmoFn, stubLocalStorage, stubSessionStorage, stubStorage } from '@just-web/browser/testing'

const storage = stubStorage()
const app = await justApp({ name: 'my-app' })
	.with(browserTestGizmoFn({ localStorage: storage, navigator: { language: 'ja' } }))
	.create()

console.log(app.browser.localStorage === storage) // => true
console.log(app.browser.navigator.language) // => 'ja'
console.log(stubLocalStorage({ getItem: () => 'stubbed' }).getItem('any')) // => 'stubbed'
console.log(stubSessionStorage({ getItem: () => 'stubbed' }).getItem('any')) // => 'stubbed'
```

```ts dom
import { justApp } from '@just-web/app'
import { browserTestGizmoFn, throwBrowserError } from '@just-web/browser/testing'

const app = await justApp({ name: 'my-app' }).with(browserTestGizmoFn({ preventDefault: true })).create()
await throwBrowserError(new Error('late'))

console.log(app.browser.errors.get().length) // => 1
```
