import { createTask, type Task } from "./task.js";

/**
 * Creates a Task that immediately resolves with the provided value.
 *
 * @typeParam T - The type of the value
 * @param value - The value to wrap in a Task
 * @returns Task that resolves with the given value
 *
 * @example
 * ```typescript
 * const t = task(42); // Task<number>
 * await t.run(); // 42
 * ```
 */
export function task<T>(value: T): Task<T> {
	return createTask(() => Promise.resolve(value));
}

/**
 * Creates a Task from a callback-style function that signals completion by calling `resolve`.
 * The function is not called until `run()` is invoked, and is called again on each `run()`.
 * A Task has no expected error channel: for operations that may reject, use `TaskEither.fromPromise`.
 *
 * `register` must not be `async`. A synchronous throw rejects `run()`, and a rejection of a returned Promise is
 * ignored, which leaves `run()` pending and may raise an unhandled rejection.
 *
 * @typeParam T - The type of the value passed to `resolve`
 * @param register - A function that receives `resolve` and starts the computation
 * @returns Task that resolves when `resolve` is called
 *
 * @example
 * ```typescript
 * const delayed = fromCallback<number>((resolve) => setTimeout(() => resolve(42), 100));
 * await delayed.run(); // 42
 * ```
 */
export function fromCallback<T>(
	register: (resolve: (value: T) => void) => void,
): Task<T> {
	return createTask(() => new Promise<T>((resolve) => register(resolve)));
}
