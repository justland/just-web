---
title: '@just-web/id'
description: Gives an app its name and a random id.
---

Adds `name` and `id` to an app. It is part of `justApp()`, so you rarely use it directly.

## idGizmoFn

```ts no-check
idGizmoFn(options: { name: string })
```

A gizmo that adds the options and `id`, a random string of up to 15 characters made with `Math.random()`.
Do not use the id as a secret.

```ts
import { incubate } from '@just-web/app'
import { idGizmoFn } from '@just-web/id'

const app = await incubate().with(idGizmoFn({ name: 'my-app' })).create()

console.log(app.name) // => 'my-app'
console.log(typeof app.id) // => 'string'
```

## idTestGizmoFn

```ts no-check
import { idTestGizmoFn } from '@just-web/id/testing'

idTestGizmoFn(options?: { name: string })
```

The same, with the name defaulting to `'test'`.

```ts
import { incubate } from '@just-web/app'
import { idTestGizmoFn } from '@just-web/id/testing'

const app = await incubate().with(idTestGizmoFn()).create()

console.log(app.name) // => 'test'
```
