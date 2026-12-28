import { createValidation, type Validation } from "./validation.js";

/**
 * Converts an array of Validations into a Validation of array.
 * Returns Valid with all values if all Validations are Valid, otherwise accumulates all errors.
 *
 * @param validations - Array of Validations to sequence
 * @returns Validation containing array of all values, or all accumulated errors
 *
 * @example
 * ```typescript
 * sequence([valid(1), valid(2), valid(3)]) // Valid([1, 2, 3])
 * sequence([valid(1), invalid("e1"), invalid("e2")]) // Invalid(["e1", "e2"])
 * ```
 */
export function sequence<T, E>(validations: readonly Validation<T, E>[]): Validation<T[], E> {
  const errors: E[] = [];
  const values: T[] = [];

  for (const v of validations) {
    v.match(
      (value) => values.push(value),
      (errs) => errors.push(...errs),
    );
  }

  return errors.length > 0
    ? createValidation({ invalid: errors })
    : createValidation({ valid: values });
}

/**
 * Maps every value to a Validation and collects the valid results.
 * Accumulates all errors in input order.
 */
export function traverse<A, B, E>(
  values: readonly A[],
  mapper: (value: A) => Validation<B, E>,
): Validation<B[], E> {
  const errors: E[] = [];
  const out: B[] = [];

  for (const value of values) {
    const result = mapper(value).toObject();
    if (result.ok) {
      out.push(result.value);
    } else {
      errors.push(...result.errors);
    }
  }

  return errors.length > 0
    ? createValidation({ invalid: errors })
    : createValidation({ valid: out });
}
