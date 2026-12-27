---
title: history and routes
description: A history object on the app, and a route registry that is not ready for production.
---

## @just-web/history

Adds `app.history`, a [`history`](https://github.com/remix-run/history) version 5 object.

```sh
npm install @just-web/app @just-web/history history
```

Install `history` too if you use TypeScript: the type declarations import from it and the package does not depend on it.

### historyGizmoFn

```ts no-check
historyGizmoFn(options?: { history: History })
```

Without options, `app.history` is `createBrowserHistory()`, which needs a browser.

```ts dom
import { justApp } from '@just-web/app'
import { historyGizmoFn } from '@just-web/history'

const app = await justApp({ name: 'my-app' }).with(historyGizmoFn()).create()
app.history.push('/songs')

console.log(window.location.pathname) // => '/songs'
```

The package also exports the types `History`, `BrowserHistory`, `HistoryGizmo` and `HistoryGizmoOptions`.

### createMemoryHistory

```ts no-check
import { createMemoryHistory } from '@just-web/history/testing'

createMemoryHistory(options?): MemoryHistory
```

The `history` library's in-memory history, for tests and for code outside a browser.

```ts
import { justApp } from '@just-web/app'
import { historyGizmoFn } from '@just-web/history'
import { createMemoryHistory } from '@just-web/history/testing'

const app = await justApp({ name: 'my-app' }).with(historyGizmoFn({ history: createMemoryHistory() })).create()
const seen: string[] = []
app.history.listen(({ action, location }) => seen.push(`${action} ${location.pathname}`))

app.history.push('/a')
app.history.replace('/b')

console.log(seen) // => [ 'PUSH /a', 'REPLACE /b' ]
```

## @just-web/routes

:::caution
Its README says: "This plugin is still in development and is not ready for production use."
:::

The README's usage example calls `createApp`, which `@just-web/app` 9 does not have. The current API is below.

```sh
npm install @just-web/app @just-web/states @just-web/routes
```

### routesGizmo

```ts no-check
routesGizmo // requires the log gizmo; adds app.routes

app.routes.register(route: string, handler: () => void): () => void   // returns unregister
app.routes.navigate(route?: string): void                             // runs the handler
app.routes.hasRoute(route: string): boolean
app.routes.clearRoutes(): void
app.routes.config({ initialRoute: string }): void                     // default '/'
```

It is a table of names and functions. **It does not read or change the URL**, and matches names exactly.
Registering a taken route, or navigating to an unknown one, logs an error.

```ts
import { justApp } from '@just-web/app'
import { routesGizmo } from '@just-web/routes'

const app = await justApp({ name: 'my-app' }).with(routesGizmo).create()
const visited: string[] = []

const off = app.routes.register('/', () => visited.push('home'))
app.routes.register('/about', () => visited.push('about'))

app.routes.navigate()
app.routes.navigate('/about')
console.log(visited) // => [ 'home', 'about' ]

off()
console.log(app.routes.hasRoute('/')) // => false

app.routes.config({ initialRoute: '/about' })
app.routes.navigate()
console.log(visited) // => [ 'home', 'about', 'about' ]

app.routes.clearRoutes()
console.log(app.routes.hasRoute('/about')) // => false
```
