import { err, ok } from "./constructors.js";
import type { Result } from "./result.js";

/**
 * Converts an array of Results into a Result of array.
 * Returns Ok with all values if all Results are Ok, otherwise the first Err.
 *
 * @param results - Array of Results to sequence
 * @returns Result containing array of all values, or the first Err
 *
 * @example
 * ```typescript
 * sequence([ok(1), ok(2), ok(3)]) // Ok([1, 2, 3])
 * sequence([ok(1), err("error")])      // Err("error")
 * ```
 */
export function sequence<T, E>(results: Result<T, E>[]): Result<T[], E> {
  const out: T[] = [];

  for (const item of results) {
    const result = item.toObject();
    if (!result.ok) {
      return err(result.error);
    }
    out.push(result.value);
  }

  return ok(out);
}

/**
 * Maps values to Results and collects their Ok values.
 * Stops at the first Err without mapping the remaining values.
 */
export function traverse<A, B, E>(
  values: readonly A[],
  mapper: (value: A) => Result<B, E>,
): Result<B[], E> {
  const out: B[] = [];

  for (const value of values) {
    const result = mapper(value).toObject();
    if (!result.ok) {
      return err(result.error);
    }
    out.push(result.value);
  }

  return ok(out);
}
