import type { Valid, ValidationObject, ValidationValue } from "./model.js";

export type Validation<T, E> = {
  /**
   * Filters the Valid value based on a predicate function.
   * If the predicate fails, returns Invalid with the provided error.
   * If this Validation is already Invalid, returns the same Invalid unchanged.
   *
   * When the predicate is a type guard, the valid type is narrowed.
   *
   * @typeParam U - The narrowed valid type when the predicate is a type guard
   * @typeParam F - The type of the error produced when the predicate fails
   * @param predicate - Function that tests the valid value
   * @param onInvalid - Function that receives the valid value and provides the error when predicate fails
   * @returns The same Validation if Invalid or predicate passes, otherwise Invalid with the provided error
   *
   * @example
   * ```typescript
   * const isPositive = (n: number) => n > 0;
   * valid(5).filterOrElse(isPositive, () => "Must be positive")   // Valid(5)
   * valid(-3).filterOrElse(isPositive, () => "Must be positive")  // Invalid(["Must be positive"])
   * invalid("error").filterOrElse(isPositive, () => "Must be positive") // Invalid(["error"])
   * ```
   */
  filterOrElse: {
    <U extends T, F>(
      predicate: (value: T) => value is U,
      onInvalid: (value: T) => F,
    ): Validation<U, E | F>;
    <F>(predicate: (value: T) => boolean, onInvalid: (value: T) => F): Validation<T, E | F>;
  };

  /**
   * Transforms the valid value using a mapping function.
   * If this Validation is Invalid, returns the same Invalid unchanged.
   *
   * @param mapper - Function to transform the contained value
   * @returns New Validation containing the transformed value, or the same Invalid
   */
  map: <U>(mapper: (value: T) => U) => Validation<U, E>;

  /**
   * Applies a function wrapped in a Validation to a value wrapped in a Validation.
   * Unlike Result, if both are Invalid, errors are accumulated (concatenated).
   *
   * @param arg - Validation containing the argument to apply the function to
   * @returns Validation containing the result, or accumulated errors if any are Invalid
   *
   * @example
   * ```typescript
   * const add = (x: number) => (y: number) => x + y;
   * valid(add(5)).ap(valid(3))         // Valid(8)
   * valid(add(5)).ap(invalid("err"))   // Invalid(["err"])
   * invalid("e1").ap(invalid("e2"))    // Invalid(["e1", "e2"]) ← errors accumulated!
   * ```
   */
  ap: <EE, A, U>(this: Validation<(a: A) => U, E>, arg: Validation<A, EE>) => Validation<U, E | EE>;

  /**
   * Combines this Validation with another Validation into a tuple.
   * If both are Valid, returns Valid containing a tuple of both values.
   * If either is Invalid, accumulates all errors.
   *
   * @param valA - The Validation to combine with this one
   * @returns Validation containing a tuple of both values, or accumulated errors
   *
   * @example
   * ```typescript
   * valid("Alice").zip(valid(30))          // Valid(["Alice", 30])
   * valid("Alice").zip(invalid("No age"))  // Invalid(["No age"])
   * invalid("e1").zip(invalid("e2"))       // Invalid(["e1", "e2"])
   * ```
   */
  zip: <EE, A>(valA: Validation<A, EE>) => Validation<readonly [T, A], E | EE>;

  /**
   * Pattern matches on the Validation, executing different functions based on its state.
   *
   * @param onValid - Function to execute if Validation is Valid, receives the value
   * @param onInvalid - Function to execute if Validation is Invalid, receives the array of errors
   * @returns The result of the executed function
   */
  match: <U>(onValid: (value: T) => U, onInvalid: (errors: readonly E[]) => U) => U;

  /**
   * Extracts the valid value, or returns a fallback value if Invalid.
   *
   * @param fallback - Function that receives the errors and returns a default value
   * @returns The valid value if present, otherwise the result of the fallback function
   */
  getOrElse: (fallback: (errors: readonly E[]) => T) => T;

  /**
   * Performs a side effect if this Validation is Valid, returning the original Validation unchanged.
   * If this Validation is Invalid, the side effect is not executed.
   *
   * @param sideEffect - Function to execute with the valid value (return value is ignored)
   * @returns The same Validation instance unchanged
   */
  tap: (sideEffect: (value: T) => unknown) => Validation<T, E>;

  /**
   * Performs a side effect if this Validation is Invalid, returning the original Validation unchanged.
   * If this Validation is Valid, the side effect is not executed.
   *
   * @param sideEffect - Function to execute with the errors array (return value is ignored)
   * @returns The same Validation instance unchanged
   */
  tapInvalid: (sideEffect: (errors: readonly E[]) => unknown) => Validation<T, E>;

  /**
   * Converts the Validation to a ValidationObject type.
   *
   * @returns A ValidationObject object representing the Validation's state
   *
   * @example
   * ```typescript
   * valid(42).toObject()           // { ok: true, value: 42 }
   * invalid("error").toObject()    // { ok: false, errors: ["error"] }
   * ```
   */
  toObject: () => ValidationObject<T, E>;
};

export function createValidation<T, E>(value: ValidationValue<T, E>): Validation<T, E> {
  const validation: Validation<T, E> = {
    filterOrElse: ((predicate: (value: T) => boolean, onInvalid: (value: T) => unknown) =>
      validation.match(
        (v) =>
          predicate(v) ? validation : createValidation<T, unknown>({ invalid: [onInvalid(v)] }),
        () => validation,
      )) as Validation<T, E>["filterOrElse"],

    map: <U>(mapper: (value: T) => U): Validation<U, E> =>
      validation.match(
        (v) => createValidation<U, E>({ valid: mapper(v) }),
        () => forceCast<T, E, U, E>(validation),
      ),

    ap: function <EE, A, U>(
      this: Validation<(a: A) => U, E>,
      arg: Validation<A, EE>,
    ): Validation<U, E | EE> {
      return this.match(
        (fn) =>
          arg.match(
            (v) => createValidation<U, E | EE>({ valid: fn(v) }),
            (errors2) =>
              createValidation<U, E | EE>({
                invalid: errors2 as readonly (E | EE)[],
              }),
          ),
        (errors1) =>
          arg.match(
            () =>
              createValidation<U, E | EE>({
                invalid: errors1 as readonly (E | EE)[],
              }),
            (errors2) =>
              createValidation<U, E | EE>({
                invalid: [...errors1, ...errors2],
              }),
          ),
      );
    },

    zip: <EE, A>(valA: Validation<A, EE>) =>
      validation.map((value) => (a: A) => [value, a] as const).ap(valA),

    match: <U>(onValid: (value: T) => U, onInvalid: (errors: readonly E[]) => U) =>
      isValid(value) ? onValid(value.valid) : onInvalid(value.invalid),

    getOrElse: (fallback) =>
      validation.match(
        (v) => v,
        (errors) => fallback(errors),
      ),

    tap: (sideEffect) => {
      validation.match(sideEffect, () => {});
      return validation;
    },

    tapInvalid: (sideEffect) => {
      validation.match(() => {}, sideEffect);
      return validation;
    },

    toObject: () =>
      validation.match<ValidationObject<T, E>>(
        (value) => ({ ok: true, value }),
        (errors) => ({ ok: false, errors }),
      ),
  };

  return validation;
}

function isValid<T, E>(value: ValidationValue<T, E>): value is Valid<T> {
  return typeof value === "object" && "valid" in value;
}

function forceCast<T, E, TT, EE>(v: Validation<T, E>): Validation<TT, EE> {
  return v as unknown as Validation<TT, EE>;
}
