import { logLevels } from '@just-web/app'
import { justTestApp } from '@just-web/app/testing'
import { a, has, some } from 'assertron'
import { nothing, produce } from 'immer'
import { testType } from 'type-plus/testing'
import { describe, expect, it } from 'vitest'
import { createState, type OnStateChange } from './state.js'

it('returns initial value', () => {
	const [value] = createState([1, 2, 3])

	expect(value).toEqual([1, 2, 3])
})

it('freezes the init value', () => {
	const init = [1, 2, 3]
	createState(init)
	expect(() => (init[3] = 4)).toThrow()
})

it('freezes the return value', () => {
	const [value] = createState([1, 2, 3])
	expect(() => (value[3] = 4)).toThrow()
})

function trap<T>(on: OnStateChange<T>) {
	let actual: T | undefined
	on(v => (actual = v))
	return {
		get() {
			return actual
		}
	}
}

describe('set()', () => {
	it('can set value directly', () => {
		const [, set, on] = createState(1)
		const t = trap(on)
		const actual = set(2)
		testType.equal<typeof actual, number>(true)
		expect(actual).toEqual(2)
		expect(t.get()).toEqual(2)
	})

	it('accepts undefined, which set value to undefined', () => {
		// can't test to make sure this is not possible if the type does not contain undefined,
		// due to: https://github.com/microsoft/TypeScript/issues/29732
		const [, set, on] = createState<number | undefined>(1)
		const t = trap(on)
		const actual = set(undefined)
		testType.equal<typeof actual, number | undefined>(true)
		expect(actual).toEqual(undefined)
		expect(t.get()).toEqual(undefined)
	})

	it('accepts an updater that returns the new value', () => {
		const [, set, on] = createState(1)
		const t = trap(on)
		const actual = set(() => 2)
		testType.equal<typeof actual, number>(true)
		expect(actual).toEqual(2)
		expect(t.get()).toEqual(2)
	})

	it('accepts an updater that modify value in-place', () => {
		const [, set, on] = createState({ a: 1 })
		const t = trap(on)
		const actual = set(v => {
			v.a = 2
		})
		testType.equal<typeof actual, { a: number }>(true)
		expect(actual).toEqual({ a: 2 })
		expect(t.get()).toEqual({ a: 2 })
	})

	it('accepts an updater that returns nothing, which set the value to undefined', () => {
		const [, set, on] = createState<{ a: number } | undefined>({ a: 1 })
		const t = trap(on)
		const actual = set(() => nothing)
		testType.equal<typeof actual, { a: number } | undefined>(true)
		expect(actual).toEqual(undefined)
		expect(t.get()).toEqual(undefined)
	})

	it('accepts an async updater that returns the new value', async () => {
		const [, set, on] = createState(1)
		const t = trap(on)
		const r = set(async () => 2)
		testType.equal<typeof r, Promise<number>>(true)
		const actual = await r
		expect(actual).toEqual(2)
		expect(t.get()).toEqual(2)
	})

	it('accepts an async updater that modify value in-place', async () => {
		const [, set, on] = createState({ a: 1 })
		const t = trap(on)
		const r = set(async v => {
			v.a = 2
		})
		testType.equal<typeof r, Promise<{ a: number }>>(true)
		const actual = await r
		expect(actual).toEqual({ a: 2 })
		expect(t.get()).toEqual({ a: 2 })
	})

	it('accepts an async updater that returns nothing, which set the value to undefined', async () => {
		const [, set, on] = createState<{ a: number } | undefined>({ a: 1 })
		const t = trap(on)
		const r = set(async () => nothing)
		testType.equal<typeof r, Promise<{ a: number } | undefined>>(true)
		const actual = await r
		expect(actual).toEqual(undefined)
		expect(t.get()).toEqual(undefined)
	})

	describe('async updater', () => {
		const tick = () => new Promise<void>(r => setTimeout(r, 0))

		it('can modify the draft in-place after an await', async () => {
			const [, set, on] = createState({ a: 1, b: { c: [1] } })
			const t = trap(on)
			const actual = await set(async v => {
				await tick()
				v.a = 2
				await tick()
				v.b.c.push(v.a)
			})
			expect(actual).toEqual({ a: 2, b: { c: [1, 2] } })
			expect(t.get()).toBe(actual)
			expect(Object.isFrozen(actual.b.c)).toBe(true)
		})

		it('can modify the draft both before and after an await', async () => {
			const [, set] = createState({ a: 1, b: 1 })
			const actual = await set(async v => {
				v.a = 2
				await tick()
				v.b = v.a + 1
			})
			expect(actual).toEqual({ a: 2, b: 3 })
		})

		it('can read the draft after an await and return a new value', async () => {
			const [, set] = createState({ a: 1, items: [{ id: 1 }, { id: 2 }] })
			const actual = await set(async v => {
				await tick()
				return { a: v.a + 1, items: v.items.filter(i => i.id === 2) }
			})
			expect(actual).toEqual({ a: 2, items: [{ id: 2 }] })
		})

		it('can return the modified draft', async () => {
			const [, set] = createState({ a: 1 })
			const actual = await set(async v => {
				await tick()
				v.a = 2
				return v
			})
			expect(actual).toEqual({ a: 2 })
		})

		it('can resolve to null', async () => {
			const [, set, on] = createState<{ a: number } | null>({ a: 1 })
			const t = trap(on)
			expect(await set(async () => null)).toBe(null)
			expect(t.get()).toBe(null)
		})

		it('clears the current value when resolved to nothing', async () => {
			const init: { a: number } | undefined = { a: 1 }
			const [, set, on] = createState<{ a: number } | undefined>(init)
			const t = trap(on)
			await set(async () => nothing)
			set(init)
			expect(t.get()).toBe(init)
		})

		it('rejects, keeps the value, and revokes the draft when the updater rejects', async () => {
			const init = { a: 1, b: {} as object }
			const [, set, on] = createState(init)
			let count = 0
			on(() => count++)
			let leaked: { a: number } | undefined
			const attached = { x: 1 }
			const r = set(async v => {
				leaked = v
				await tick()
				v.a = 2
				v.b = attached
				throw new Error('failed')
			})
			await expect(r).rejects.toThrow('failed')
			expect(count).toBe(0)
			expect(init.a).toBe(1)
			expect(Object.isFrozen(attached)).toBe(false)
			expect(() => (leaked!.a = 3)).toThrow('revoked')
			expect(
				set(v => {
					v.a++
				})
			).toEqual({ a: 2, b: {} })
		})

		it('revokes the draft after the updater resolves', async () => {
			const [, set] = createState({ a: 1 })
			let leaked: { a: number } | undefined
			await set(async v => {
				leaked = v
				await tick()
				v.a = 2
			})
			expect(() => (leaked!.a = 3)).toThrow('revoked')
		})

		it('rejects when the updater modifies the draft and returns a new value', async () => {
			const [, set, on] = createState({ a: 1 })
			const t = trap(on)
			const r = set(async v => {
				await tick()
				v.a = 2
				return { a: 3 }
			})
			await expect(r).rejects.toThrow('[Immer]')
			expect(t.get()).toBe(undefined)
		})

		it('works from the value at the time of the call, so the last one to resolve wins', async () => {
			const [, set, on] = createState({ a: 0, b: 0, c: 0 })
			const calls: unknown[] = []
			on((v, prev) => calls.push([v, prev]))
			const slow = set(async v => {
				await tick()
				await tick()
				v.a = 1
			})
			const fast = set(async v => {
				await Promise.resolve()
				v.b = 1
			})
			set(v => {
				v.c = 1
			})
			await Promise.all([slow, fast])
			const init = { a: 0, b: 0, c: 0 }
			expect(calls).toEqual([
				[{ a: 0, b: 0, c: 1 }, init],
				[{ a: 0, b: 1, c: 0 }, init],
				[{ a: 1, b: 0, c: 0 }, init]
			])
		})
	})

	describe('sync updater', () => {
		it('can return a new value containing parts of the draft', () => {
			const init = { a: { x: 1 }, items: [{ id: 1 }, { id: 2 }] }
			const [, set] = createState(init)
			const actual = set(v => ({ a: v.a, items: v.items.filter(i => i.id === 2) }))
			expect(actual).toEqual({ a: { x: 1 }, items: [{ id: 2 }] })
			expect(actual.a).toBe(init.a)
			expect(Object.isFrozen(actual.items)).toBe(true)
		})

		it('returns the same value when the draft is not modified', () => {
			const init = { a: 1 }
			const [, set] = createState(init)
			expect(set(() => {})).toBe(init)
		})

		it('throws when the updater modifies the draft and returns a new value', () => {
			const [, set] = createState({ a: 1 })
			expect(() =>
				set(v => {
					v.a = 2
					return { a: 3 }
				})
			).toThrow('An immer producer returned a new value *and* modified its draft')
		})

		it('rethrows, keeps the value, and revokes the draft when the updater throws', () => {
			const [, set] = createState({ a: 1 })
			let leaked: { a: number } | undefined
			expect(() =>
				set(v => {
					leaked = v
					v.a = 2
					throw new Error('failed')
				})
			).toThrow('failed')
			expect(() => leaked!.a).toThrow('revoked')
			expect(set(() => {})).toEqual({ a: 1 })
		})

		it('does not freeze the result of a nested produce until the updater completes', () => {
			const [, set] = createState({ list: [] as number[] })
			const actual = set(v => {
				v.list = produce([] as number[], l => {
					l.push(1)
				})
				v.list.push(2)
			})
			expect(actual).toEqual({ list: [1, 2] })
		})
	})

	it('triggers onChange with new and prev value', () => {
		const [, set, onChange] = createState([1, 2, 3])

		let newValue: number[] | undefined
		let oldValue: number[]
		onChange((value, prev) => ((newValue = value), (oldValue = prev)))
		set([1, 2, 4])

		expect(newValue!).toEqual([1, 2, 4])
		expect(oldValue!).toEqual([1, 2, 3])
	})

	it('will not trigger onChange if the value does not change', () => {
		const [value, set, onChange] = createState([1, 2, 3])

		onChange(() => {
			throw 'should not trigger'
		})
		set(value)
	})

	it('can use a custom logger', async () => {
		const { log } = await justTestApp({ log: { logLevel: logLevels.all } }).create()
		const [, set] = createState([1], { logger: log.getLogger() })
		set([2])

		a.satisfies(log.reporter.getLogMessagesWithIdAndLevel(), some('test (PLANCK) state changed: [ 1 ] [ 2 ]'))
	})
})

describe('reset()', () => {
	it('resets to the original value', () => {
		const [, set, on, reset] = createState(1)

		let a: number | undefined
		on(v => (a = v))
		set(3)
		reset()
		expect(a!).toBe(1)
	})
})

describe('onChange()', () => {
	it('registers handler only once', () => {
		const [, set, onChange] = createState(1)
		let count = 0
		const handler = () => count++
		onChange(handler)
		onChange(handler)
		set(2)

		expect(count).toBe(1)
	})

	it('can use a custom logger', async () => {
		const { log } = await justTestApp({ log: { logLevel: logLevels.all } }).create()
		const [, , onChange] = createState([1], { logger: log.getLogger() })

		let count = 0
		const handler = () => count++
		onChange(handler)

		a.satisfies(log.reporter.getLogMessagesWithIdAndLevel(), some('test (TRACE) new onChange handler: () => count++'))
	})

	it('skip if the same handler is already registered', async () => {
		const { log } = await justTestApp({ log: { logLevel: logLevels.all } }).create()
		const [, , onChange] = createState([1], { logger: log.getLogger() })

		let count = 0
		const handler = () => count++
		onChange(handler)
		onChange(handler)

		// show that setting only occurs once
		a.satisfies(log.reporter.getLogMessagesWithIdAndLevel(), some('test (TRACE) new onChange handler: () => count++'))
	})

	it('returns a dispose function', async () => {
		const { log } = await justTestApp({ log: { logLevel: logLevels.all } }).create()
		const logger = log.getLogger()

		const [, , onChange] = createState([1], { logger })

		let count = 0
		const handler = () => count++
		const dispose = onChange(handler)
		dispose()

		onChange(handler)

		a.satisfies(
			log.reporter.getLogMessagesWithIdAndLevel(),
			has('test (TRACE) new onChange handler: () => count++', 'test (TRACE) new onChange handler: () => count++')
		)
	})

	it(`the dup handler's dispose function does nothing`, async () => {
		const { log } = await justTestApp({ log: { logLevel: logLevels.all } }).create()
		const logger = log.getLogger('test')

		const [, set, onChange] = createState([1], { logger })

		let count = 0
		const handler = () => count++
		onChange(handler)
		const dispose = onChange(handler)
		dispose()

		set([2])

		expect(count).toBe(1)
	})

	it.todo('handler throws will not affect set call')
})

describe('function as value', () => {
	const initFn = (x: number) => x + 1
	const init = Object.assign(initFn, { b: 1 })
	it('gets the init function as value', () => {
		const [v] = createState(initFn)

		expect(v).toStrictEqual(initFn)
	})

	it('gets the function object as value', () => {
		const [v] = createState(init)

		expect(v).toStrictEqual(init)
	})

	describe('set()', () => {
		it('set new funcion', () => {
			const [, set] = createState(initFn)
			const actual = set((a: number) => a - 1)
			expect(actual!(2)).toEqual(1)
		})

		it('set new funcion object', () => {
			const [, set] = createState(init)
			const actual = set(Object.assign((a: number) => a - 1, { b: 2 }))
			expect(actual!(2)).toEqual(1)
		})

		it('accepts undefined, setting value to undefined', () => {
			const [, set] = createState<typeof init | undefined>(init)
			const actual = set(undefined)
			expect(actual).toEqual(undefined)
		})
	})
})
