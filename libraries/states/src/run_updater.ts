import { createDraft, current, finishDraft, isDraftable, nothing, original, produce } from 'immer'
import { isPromise } from 'type-plus'

/**
 * Runs the updater against `base` and gets the resulting value.
 *
 * `produce()` revokes the draft as soon as the updater returns (immer 10 dropped async support),
 * so the draft is created manually and stays usable until an async updater settles.
 *
 * @returns the new value, or a promise of it if the updater is async.
 */
export function runUpdater<T>(base: T, updater: (draft: any) => unknown): T | Promise<T> {
	const { draft, finish, discard } = openDraft(base)

	let result: unknown
	try {
		// Still run within `produce()`, for its check on `base`,
		// and so that `produce()` calls inside the updater are treated as nested.
		produce(base, () => {
			result = updater(draft)
		})
	} catch (e) {
		discard()
		throw e
	}

	if (isPromise(result)) {
		return result.then(finish, e => {
			discard()
			throw e
		})
	}
	return finish(result)
}

function openDraft<T>(base: T) {
	if (!isDraftable(base)) {
		return {
			draft: base,
			finish: (result: unknown) => produce(base, () => result as any) as T,
			discard() {}
		}
	}

	// `finishDraft()` does not accept a replacement value.
	// Wrapping `base` lets a returned value be assigned to the wrapper,
	// so that immer resolves the drafts within it.
	const root = createDraft<{ value: any }>({ value: base })
	const draft = root.value

	function discard() {
		// detach the draft, so that values assigned to it are not frozen
		root.value = undefined
		finishDraft(root)
	}

	return {
		draft,
		finish(result: unknown): T {
			if (result !== undefined && result !== draft) {
				if (current(draft) !== original(draft)) {
					discard()
					throwModifiedAndReturned()
				}
				root.value = result === nothing ? undefined : result
			}
			return (finishDraft(root) as { value: T }).value
		},
		discard
	}
}

/**
 * Makes immer throw its own error for an updater which modifies the draft and also returns a new value.
 */
function throwModifiedAndReturned() {
	produce({ modified: false }, draft => {
		draft.modified = true
		return { modified: true }
	})
}
