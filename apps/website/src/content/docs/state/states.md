---
title: '@just-web/states'
description: Values, stores and registries that notify on change, updated with immer.
---

Small observable state: a value that notifies its subscribers when it changes, with updates through
[immer](https://immerjs.github.io/immer/). Other just-web packages use it. It is not bound to any UI library.

```sh
npm install @just-web/app @just-web/states
```

## statesGizmo

```ts no-check
statesGizmo // requires the log gizmo; adds app.states
```

`app.states` has `createState`, `createStore` and `createRegistry`. They log state changes
with the app logger at `planck` level.

```ts
import { justApp } from '@just-web/app'
import { statesGizmo } from '@just-web/states'

const app = await justApp({ name: 'my-app' }).with(statesGizmo).create()
const count = app.states.createStore(0)
count.set(1)

console.log(count.get()) // => 1
```

The same three functions are also exported directly.

## createStore

```ts no-check
createStore<T>(value: T, meta?: { logger?: Logger }): {
	get(): T
	set(value: T | ((draft: T) => T | void | typeof nothing)): T
	onChange(handler: (value: T, prev: T) => void): () => void
	reset(): void
}
```

`onChange` returns a function that unsubscribes. Adding the same handler twice subscribes it once.

```ts
import { createStore } from '@just-web/states'

const user = createStore({ name: 'Ann', visits: 0 })
const off = user.onChange((now, before) => console.log(`${before.visits} -> ${now.visits}`))

user.set(draft => {
	draft.visits++
})
console.log(user.get()) // => { name: 'Ann', visits: 1 }

off()
user.reset()
console.log(user.get()) // => { name: 'Ann', visits: 0 }
```

How `set` behaves:

- Passing the current value changes nothing and notifies no one. An updater function always notifies, even if it changes nothing.
- An updater can change the draft or return a new value. Return `nothing` to set `undefined`.
- When the initial value is itself a function, `set` stores what you pass and does not call it.
- The value is frozen. For a plain object you pass in, only the top level is frozen.

```ts
import { createStore, nothing } from '@just-web/states'

const store = createStore<number | undefined>(1)
store.onChange(value => console.log('changed to', value))

store.set(1)
store.set(() => nothing)
console.log(store.get()) // => undefined
```

### Async updaters

`set` returns a promise when the updater does. Change the draft **before** the first `await`.
After it the draft is revoked, so return the new value instead.

```ts
import { createStore } from '@just-web/states'

const store = createStore({ n: 1 })

await store.set(async () => ({ n: 2 }))
console.log(store.get()) // => { n: 2 }

await store.set(async draft => {
	await null
	draft.n = 3
}) // => throws TypeError
```

## createState

```ts no-check
createState<T>(init: T, meta?): [value: T, set, onChange, reset]
```

The same as a store, as a tuple. **`value` is the initial value and does not change** when you call `set`.
Use a store when you need to read the current value.

```ts
import { createState } from '@just-web/states'

const [value, set, onChange] = createState('a')
let latest = value
onChange(next => {
	latest = next
})
set('b')

console.log(value) // => 'a'
console.log(latest) // => 'b'
```

## createRegistry

```ts no-check
createRegistry<K, T>(init?: Record<K, T>, meta?): Store<Record<K, T>> & {
	keys(): K[]
	has(key: K): boolean
	size(): number
	values(): T[]
}
```

A store of a record. `has` is `false` for a key whose value is `undefined`, although `keys` and `size` count it.

```ts
import { createRegistry } from '@just-web/states'

const songs = createRegistry<string, number>()
songs.set(draft => {
	draft.melt = 5
})

console.log(songs.keys()) // => [ 'melt' ]
console.log(songs.has('melt')) // => true
console.log(songs.size()) // => 1
console.log(songs.values()) // => [ 5 ]
```

## toReadonlyStore and toReadonlyRegistry

```ts no-check
toReadonlyStore(store): { get, onChange }
toReadonlyRegistry(registry): { get, onChange, keys, has, size, values }
```

A view without `set` and `reset`, to hand to code that should only read.

```ts
import { createRegistry, createStore, toReadonlyRegistry, toReadonlyStore } from '@just-web/states'

console.log(Object.keys(toReadonlyStore(createStore(0)))) // => [ 'get', 'onChange' ]
console.log(Object.keys(toReadonlyRegistry(createRegistry()))) // => [ 'get', 'onChange', 'keys', 'has', 'size', 'values' ]
```

## adder, withAdder, push and unshift

```ts no-check
adder(store, handler: (draft, entry) => void): (...entries) => void
withAdder(store, handler): typeof store & { add(...entries): void }
push(draft, entry)    // handler that appends to an array
unshift(draft, entry) // handler that prepends to an array
```

```ts
import { adder, createStore, push, unshift, withAdder } from '@just-web/states'

const queue = withAdder(createStore<string[]>([]), push)
queue.add('b', 'c')
adder(queue, unshift)('a')

console.log(queue.get()) // => [ 'a', 'b', 'c' ]
```

## nothing and isNothing

```ts no-check
nothing // immer's marker for "set to undefined"
isNothing(value: unknown): boolean
```

```ts
import { isNothing, nothing } from '@just-web/states'

console.log(isNothing(nothing)) // => true
console.log(isNothing(undefined)) // => false
```

The package also exports the types `Store`, `ReadonlyStore`, `Registry`, `ReadonlyRegistry`, `Updater`,
`SetState`, `StatesGizmo`, and immer's `Draft` and `WritableDraft`.
