---
title: '@just-web/events'
description: An event emitter on the app, with typed events.
---

Adds `app.events.emitter`, an [eventemitter3](https://github.com/primus/eventemitter3) by default, so features can talk
without importing each other.

```sh
npm install @just-web/app @just-web/events
```

## eventsGizmoFn

```ts no-check
eventsGizmoFn(options?: { emitter?: EventEmitterLike })
```

Requires the log gizmo. Errors thrown while emitting are caught and logged.

```ts
import { justApp } from '@just-web/app'
import { eventsGizmoFn, justEvent } from '@just-web/events'

const app = await justApp({ name: 'my-app' }).with(eventsGizmoFn()).create()
const played = justEvent<string>('player.played')

const heard: string[] = []
played.listenTo(app.events.emitter, song => heard.push(song))
played.emitBy(app.events.emitter, 'Melt')

console.log(heard) // => [ 'Melt' ]
```

**A listener that throws still stops the listeners after it.** The error is caught around the whole `emit`,
not around each listener.

```ts
import { createMemoryLogReporter, justApp } from '@just-web/app'
import { eventsGizmoFn } from '@just-web/events'

const reporter = createMemoryLogReporter()
const app = await justApp({ name: 'my-app', log: { reporters: [reporter] } }).with(eventsGizmoFn()).create()
const heard: string[] = []

app.events.emitter.on('go', () => {
	throw new Error('broken')
})
app.events.emitter.on('go', () => heard.push('second'))
app.events.emitter.emit('go')

console.log(heard) // => []
console.log(reporter.logs.filter(l => l.args[0] instanceof Error).length) // => 1
```

## justEvent

```ts no-check
justEvent<Value, Meta?>(type: string, defaultListener?): {
	(value, meta?): [value, meta]        // arguments for emit
	type: string
	listener(fn): fn                     // a typed listener
	listenTo(emitter, fn): void
	emitBy(emitter, value, meta?): void
	defaultListener?
}
```

A typed event name. It is re-exported from
[`@unional/events-plus`](https://github.com/cyberuni/events-plus).

```ts
import { justEvent } from '@just-web/events'
import { EventEmitter } from 'eventemitter3'

const count = justEvent<number>('count')
const emitter = new EventEmitter()
let total = 0

emitter.on(count.type, count.listener(value => (total += value)))
emitter.emit(count.type, ...count(2))

console.log(total) // => 2
```

The package also exports the types `EventsGizmo`, `JustEventEmpty`, `JustEventUno` and `JustEventDuo`.
