---
title: '@just-web/fetch'
description: The Fetch API as a gizmo, so tests can replace it.
---

Adds `app.fetch`. Code that takes `fetch` from the app can be tested without the network.

```sh
npm install @just-web/app @just-web/fetch
```

## fetchGizmo

```ts no-check
fetchGizmo // adds app.fetch
```

`app.fetch` is the global `fetch`, bound to `globalThis`. It works in browsers and in Node.js.

```ts
import { justApp } from '@just-web/app'
import { fetchGizmo } from '@just-web/fetch'

const app = await justApp({ name: 'my-app' }).with(fetchGizmo).create()
const response = await app.fetch('data:text/plain,hello')

console.log(await response.text()) // => 'hello'
```

The `Fetch` type describes it: `(input: Request)` or `(input: string | URL, init?: RequestInit)`, resolving to a `Response`.
`FetchGizmo` is the gizmo's type.

## fetchTestGizmoFn

```ts no-check
import { fetchTestGizmoFn } from '@just-web/fetch/testing'

fetchTestGizmoFn(options?: { fetch?: Fetch })
```

Adds your `fetch`, or the global one when you pass none.

```ts
import { justApp } from '@just-web/app'
import { fetchTestGizmoFn } from '@just-web/fetch/testing'

const app = await justApp({ name: 'my-app' })
	.with(fetchTestGizmoFn({ fetch: async () => new Response('stubbed') }))
	.create()
const response = await app.fetch('https://example.com/')

console.log(await response.text()) // => 'stubbed'
```
