import type { Option } from "../option/option.js";
import type { Result } from "../result/result.js";
import { createValidation, type Validation } from "./validation.js";

/**
 * Creates a Validation containing a valid value.
 *
 * @param value - The valid value to wrap
 * @returns Validation containing the valid value
 *
 * @example
 * ```typescript
 * const v = valid(42); // Validation<never, number>
 * ```
 */
export function valid<T, E = never>(value: T): Validation<E, T> {
	return createValidation({ valid: value });
}

/**
 * Creates a Validation containing a single error.
 *
 * @param error - The error to wrap
 * @returns Validation containing the error
 *
 * @example
 * ```typescript
 * const v = invalid("Something went wrong"); // Validation<string, never>
 * ```
 */
export function invalid<E, T = never>(error: E): Validation<E, T> {
	return createValidation({ invalid: [error] });
}

/**
 * Creates a Validation from a Result.
 * Ok values become Valid, Err values become Invalid (with a single error).
 *
 * @param result - The Result to convert
 * @returns Validation equivalent of the Result
 *
 * @example
 * ```typescript
 * fromResult(ok(42))       // Valid(42)
 * fromResult(err("error")) // Invalid(["error"])
 * ```
 */
export function fromResult<E, T>(result: Result<T, E>): Validation<E, T> {
	return result.match(
		(value) => valid<T, E>(value),
		(error) => invalid<E, T>(error),
	);
}

/**
 * Creates a Validation from an Option.
 * Some values become Valid, None becomes Invalid with the provided error.
 *
 * @param opt - The Option to convert
 * @param onNone - Function that provides the error when Option is None
 * @returns Validation equivalent of the Option
 *
 * @example
 * ```typescript
 * fromOption(some(42), () => "missing")   // Valid(42)
 * fromOption(none(), () => "missing")     // Invalid(["missing"])
 * ```
 */
export function fromOption<E, T>(
	opt: Option<T>,
	onNone: () => E,
): Validation<E, T> {
	return opt.match(
		() => invalid<E, T>(onNone()),
		(value) => valid<T, E>(value),
	);
}
