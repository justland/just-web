---
title: Gizmos
description: Define a gizmo, declare what it needs, and compose gizmos in order.
---

Gizmos come from [`@unional/gizmo`](https://github.com/cyberuni/async-fp/tree/main/packages/gizmo).
`@just-web/app` re-exports `define`, `incubate` and the gizmo types, so an app imports them from one place.

## define

```ts no-check
define(gizmo: { static?, dynamic?, create(ctx) }): typeof gizmo
define(gizmoFn: (...args) => gizmo): typeof gizmoFn
```

`define` returns its argument. It exists for TypeScript: it types `ctx` from `static` and `dynamic`.
`create` returns an object. Its properties are assigned onto the app.

```ts
import { define, incubate } from '@just-web/app'

const counter = define({
	async create() {
		let value = 0
		return { counter: { next: () => ++value } }
	}
})

const app = await incubate().with(counter).create()

console.log(app.counter.next()) // => 1
```

Pass a function to `define` when the gizmo takes options.

```ts
import { define, incubate } from '@just-web/app'

const counterFn = define((start: number) => ({
	async create() {
		let value = start
		return { counter: { next: () => ++value } }
	}
}))

const app = await incubate().with(counterFn(10)).create()

console.log(app.counter.next()) // => 11
```

`define.Infer<typeof counterFn>` is the type a gizmo adds to the app.

Gizmos are assigned in order, so a later property of the same name replaces an earlier one.
Put each feature under its own property.

## Required and optional dependencies

```ts no-check
define.require<Type>()   define.require(gizmo)
define.optional<Type>()  define.optional(gizmo)
```

`static` declares what `create(ctx)` expects. Required parts are typed as present, optional parts as possibly `undefined`.
You can name a type, so any gizmo that provides that shape will do.

```ts
import { define, incubate } from '@just-web/app'

type Store = { store: { load(): string } }
type Audio = { audio: { volume: number } }

const player = define({
	static: define.require<Store>().optional<Audio>(),
	async create({ store, audio }) {
		return { player: { describe: () => `${store.load()} at ${audio?.volume ?? 'default'} volume` } }
	}
})

const store = define({
	async create() {
		return { store: { load: () => 'Melt' } }
	}
})

const app = await incubate().with(store).with(player).create()

console.log(app.player.describe()) // => 'Melt at default volume'
```

## Order

**The declaration is a type check. The incubator does not sort or check anything at runtime.**
It runs the gizmos in the order you added them.

When a required gizmo is missing, `.with()` returns `MissingDependency<...>`,
and the next call is a type error such as
`Property 'create' does not exist on type 'MissingDependency<"store">'`.

JavaScript gets no such check. A gizmo added too early sees `undefined`:

```ts
import { define, incubate } from '@just-web/app'

const first = define({
	async create() {
		return { k: 1 }
	}
})
const second = define({
	static: define.require(first),
	async create(ctx) {
		return { seen: ctx.k }
	}
})

// @ts-expect-error `second` needs `first` before it
const app = await incubate().with(second).with(first).create()

console.log(app) // => { seen: undefined, k: 1 }
```

## incubate

```ts no-check
incubate(base?: object): GizmoIncubator
```

`incubate()` starts an empty incubator. `justApp()` is one with the id and log gizmos already added.

| Method | Effect |
| --- | --- |
| `.with(gizmo)` | add a gizmo |
| `.merge(object)` | assign a ready-made object onto the app |
| `.init(fn)` | run `fn(app)` during `create`; only `.create()` is left in the type |
| `.create(fn?)` | build the app, run `fn(app)`, and resolve to the app |

```ts
import { incubate } from '@just-web/app'

const steps: string[] = []

const app = await incubate()
	.merge({ version: 2 })
	.init(() => {
		steps.push('init')
	})
	.create(() => {
		steps.push('create')
	})

console.log(app) // => { version: 2 }
console.log(steps) // => [ 'init', 'create' ]
```

## Start and cleanup

`create` can return `[value, start]`. `start` runs right after its own gizmo is added,
before the next gizmo is created. If `start` returns a function, `incubate.cleanup(app)` calls it.

```ts
import { define, incubate } from '@just-web/app'

const steps: string[] = []

const server = define({
	async create() {
		return [
			{ server: { port: 80 } },
			() => {
				steps.push('started')
				return () => steps.push('closed')
			}
		]
	}
})
const later = define({
	async create() {
		steps.push('later created')
	}
})

const app = await incubate().with(server).with(later).create()

console.log(steps) // => [ 'started', 'later created' ]

incubate.cleanup(app)
console.log(steps) // => [ 'started', 'later created', 'closed' ]
```

Calling `cleanup` again runs the same functions again, so call it once.

## Dynamic dependencies

A gizmo can declare `dynamic` dependencies and read them with `await ctx.load(name)`.
The gizmo library's own README says they are not fully tested and may be removed, so prefer `static`.
