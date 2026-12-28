import type { Option } from "../option/option.js";
import { createResult, type Result } from "./result.js";

/**
 * Creates a Result containing an error value (Err).
 *
 * @typeParam E - The type of the error value
 * @typeParam T - The type of the success value (defaults to never since this is an error)
 * @param error - The error value to wrap
 * @returns Result containing the error value on the Err side
 *
 * @example
 * ```typescript
 * const error = err("Something went wrong"); // Result<never, string>
 * ```
 */
export function err<E, T = never>(error: E): Result<T, E> {
  return createResult({ err: error });
}

/**
 * Creates a Result containing a success value (Ok).
 *
 * @typeParam T - The type of the success value
 * @typeParam E - The type of the error value (defaults to never since this is a success)
 * @param value - The success value to wrap
 * @returns Result containing the success value on the Ok side
 *
 * @example
 * ```typescript
 * const success = ok(42); // Result<number, never>
 * ```
 */
export function ok<T, E = never>(value: T): Result<T, E> {
  return createResult({ ok: value });
}

/**
 * Creates a Result from a potentially nullable value.
 * If the value is null or undefined, creates a Err with the provided error.
 * If the value is present, creates a Ok with the value.
 *
 * @typeParam E - The type of the error value
 * @typeParam T - The type of the success value
 * @param nullable - The potentially null/undefined value
 * @param onNullish - Function that provides the error value when nullable is null/undefined
 * @returns Result containing the value if present, or the error if null/undefined
 *
 * @example
 * ```typescript
 * fromNullable("hello", () => "empty") // Ok("hello")
 * fromNullable(null, () => "empty")    // Err("empty")
 * fromNullable(undefined, () => "empty") // Err("empty")
 * ```
 */
export function fromNullable<T, E>(
  nullable: T | null | undefined,
  onNullish: () => E,
): Result<T, E> {
  return nullable != null ? ok<T, E>(nullable) : err<E, T>(onNullish());
}

/**
 * Safely executes a function that might throw, converting exceptions to Result.
 *
 * When `onThrow` is omitted, the thrown value is preserved as `unknown`.
 *
 * @param fn - The function to execute that might throw
 * @param onThrow - Optional function that maps the caught value to an error
 * @returns Result containing the result if successful, or the caught error if thrown
 *
 * @example
 * ```typescript
 * tryCatch(() => JSON.parse("42")) // Ok(42)
 * tryCatch(() => JSON.parse("invalid")) // Err(unknown)
 * tryCatch(
 *   () => JSON.parse("invalid"),
 *   (err) => `Parse error: ${String(err)}`
 * ) // Err("Parse error: ...")
 * ```
 */
export function tryCatch<T>(fn: () => T): Result<T, unknown>;
export function tryCatch<T, E>(fn: () => T, onThrow: (err: unknown) => E): Result<T, E>;
export function tryCatch<T, E>(fn: () => T, onThrow?: (err: unknown) => E): Result<T, unknown> {
  try {
    return ok(fn());
  } catch (thrown) {
    return err(onThrow ? onThrow(thrown) : thrown);
  }
}

/**
 * Creates a Result from an Option by providing an error value for the None case.
 *
 * @typeParam E - The type of the error value
 * @typeParam T - The type of the success value
 * @param opt - The Option to convert
 * @param onNone - Function that provides the error value when Option is None
 * @returns Result containing the Option's value if Some, or the error if None
 *
 * @example
 * ```typescript
 * fromOption(some(42), () => "empty")   // Ok(42)
 * fromOption(none(), () => "empty")     // Err("empty")
 * ```
 */
export function fromOption<T, E>(opt: Option<T>, onNone: () => E): Result<T, E> {
  return opt.match(
    (value) => ok<T, E>(value),
    () => err<E, T>(onNone()),
  );
}
