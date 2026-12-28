import type { Err, ResultObject, ResultValue } from "./model.js";

export type Result<T, E> = {
  /**
   * Filters the Result based on a predicate function applied to the Ok value.
   *
   * When the predicate is a type guard, the Ok type is narrowed.
   *
   * @typeParam U - The narrowed Ok type when the predicate is a type guard
   * @typeParam F - The type of the error produced when the predicate fails
   * @param predicate - Function that tests the Ok value
   * @param onErr - Function that receives the Ok value and provides the error when predicate fails
   * @returns The same Result if Err or predicate passes, otherwise Err with the provided error
   *
   * @example
   * ```typescript
   * const isPositive = (n: number) => n > 0;
   * ok(5).filterOrElse(isPositive, () => "Must be positive")  // Ok(5)
   * ok(-3).filterOrElse(isPositive, () => "Must be positive") // Err("Must be positive")
   * err("error").filterOrElse(isPositive, () => "Must be positive") // Err("error")
   *
   * const isDefined = <A>(a: A | undefined): a is A => a !== undefined;
   * ok<string | undefined>(undefined).filterOrElse(isDefined, () => "missing") // Err("missing"), Result<string, string>
   * ```
   */
  filterOrElse: {
    <U extends T, F>(predicate: (value: T) => value is U, onErr: (value: T) => F): Result<U, E | F>;
    <F>(predicate: (value: T) => boolean, onErr: (value: T) => F): Result<T, E | F>;
  };

  /**
   * Transforms the Ok value using a mapping function.
   *
   * @typeParam U - The type of the transformed value
   * @param mapper - Function to transform the Ok value
   * @returns New Result with the transformed Ok value, or the same Err if error
   *
   * @example
   * ```typescript
   * ok(5).map(x => x * 2)        // Ok(10)
   * err("error").map(x => x * 2)   // Err("error")
   * ```
   */
  map: <U>(mapper: (value: T) => U) => Result<U, E>;

  /**
   * Transforms the Err value using a mapping function.
   * If this Result is Ok, the mapper is not called.
   *
   * @typeParam F - The type of the transformed error
   * @param mapper - Function to transform the Err value
   * @returns New Result with the transformed Err value, or the same Ok if success
   *
   * @example
   * ```typescript
   * err("error").mapErr(e => `mapped: ${e}`)  // Err("mapped: error")
   * ok(42).mapErr(e => `mapped: ${e}`)      // Ok(42)
   * ```
   */
  mapErr: <F>(mapper: (error: E) => F) => Result<T, F>;

  /**
   * Returns this Result if it's Ok, otherwise returns the result of the fallback function.
   *
   * @typeParam EE - The type of the error in the fallback Result
   * @param fallback - Function that takes the Err value and returns an alternative Result
   * @returns This Result if Ok, otherwise the Result returned by the fallback function
   *
   * @example
   * ```typescript
   * ok(42).orElse((err) => ok(0))           // Ok(42)
   * err("error").orElse((err) => ok(0))       // Ok(0)
   * ```
   */
  orElse: <EE>(fallback: (error: E) => Result<T, EE>) => Result<T, E | EE>;

  /**
   * Applies a function wrapped in a Result to a value wrapped in a Result.
   *
   * @typeParam A - The type of the argument value
   * @typeParam U - The type of the function's return value
   * @param arg - Result containing the argument to apply the function to
   * @returns Result containing the function result, or the first Err if any Result is Err
   *
   * @example
   * ```typescript
   * const add = (x: number) => (y: number) => x + y;
   * ok(add(5)).ap(ok(3))     // Ok(8)
   * ok(add(5)).ap(err("err"))  // Err("err")
   * err("err").ap(ok(3))       // Err("err")
   * ```
   */
  ap: <EE, A, U>(this: Result<(a: A) => U, E>, arg: Result<A, EE>) => Result<U, E | EE>;

  /**
   * Swaps the Err and Ok sides of the Result.
   *
   * @returns Result with Err and Ok sides swapped
   *
   * @example
   * ```typescript
   * ok(42).swap()        // Err(42)
   * err("error").swap()    // Ok("error")
   * ```
   */
  swap: () => Result<E, T>;

  /**
   * Combines this Result with another Result into a tuple.
   *
   * @typeParam EE - Err type of the Result to combine with
   * @typeParam A - Ok type of the Result to combine with
   * @param resultA - The Result to combine with this one
   * @returns Result containing a tuple of both Ok values, or the first Err if any Result is Err
   *
   * @example
   * ```typescript
   * ok("Alice").zip(ok(30))        // Ok(["Alice", 30])
   * ok("Alice").zip(err("No age"))   // Err("No age")
   * err("No name").zip(ok(30))       // Err("No name")
   * ```
   */
  zip: <EE, A>(resultA: Result<A, EE>) => Result<readonly [T, A], E | EE>;

  /**
   * Flattens a nested Result structure by removing one level of nesting.
   *
   * @typeParam EE - Err type of the inner Result
   * @typeParam U - Ok type of the inner Result
   * @returns The inner Result if this Result is Ok, otherwise this Result unchanged
   *
   * @example
   * ```typescript
   * ok(ok(42)).flatten() // Ok(42)
   * ok(err("inner error")).flatten() // Err("inner error")
   *
   * ```
   */
  flatten: <EE, U>(this: Result<Result<U, EE>, E>) => Result<U, E | EE>;

  /**
   * Chains Result-returning operations together (monadic bind).
   *
   * @typeParam EE - The error type of the Result returned by the mapper
   * @typeParam U - The success type of the Result returned by the mapper
   * @param mapper - Function that takes a Ok value and returns a Result
   * @returns The Result returned by mapper if this Result is Ok, otherwise this Result unchanged
   *
   * @example
   * ```typescript
   * const safeDivide = (x: number, y: number) =>
   *   y === 0 ? err("Division by zero") : ok(x / y);
   *
   * ok(10).flatMap(x => safeDivide(x, 2))  // Ok(5)
   * ok(10).flatMap(x => safeDivide(x, 0))  // Err("Division by zero")
   * err("error").flatMap(x => safeDivide(x, 2)) // Err("error") - mapper not called
   * ```
   */
  flatMap: <EE, U>(mapper: (value: T) => Result<U, EE>) => Result<U, E | EE>;

  /**
   * Performs a side effect if this Result is Ok, returning the original Result unchanged.
   * If this Result is Err, the side effect is not executed and the Result is returned as-is.
   *
   * @param sideEffect - Function to execute with the Ok value (return value is ignored)
   * @returns The same Result instance unchanged
   *
   * @example
   * ```typescript
   * ok(42)
   *   .tap(value => console.log(`Got value: ${value}`)) // Logs: "Got value: 42"
   * err("error")
   *   .tap(value => console.log(`Got value: ${value}`)) // No log output
   *
   * ```
   */
  tap: (sideEffect: (value: T) => unknown) => Result<T, E>;

  /**
   * Runs a side effect with the Err value. Returns the original Result unchanged.
   * If this Result is Ok, the side effect is not called.
   *
   * @param sideEffect - Function to run with the Err value
   * @returns The same Result
   *
   * @example
   * ```typescript
   * err("error").tapErr(e => console.log(e))  // Logs "error", returns Err("error")
   * ok(42).tapErr(e => console.log(e))      // No log, returns Ok(42)
   * ```
   */
  tapErr: (sideEffect: (error: E) => unknown) => Result<T, E>;

  /**
   * Pattern matches on the Result, executing different functions based on its state.
   *
   * @typeParam U - The return type of both matcher functions
   * @param onOk - Function to execute if Result is Ok, receives the Ok value
   * @param onErr - Function to execute if Result is Err, receives the Err value
   * @returns The result of the executed function
   *
   * @example
   * ```typescript
   * ok(42).match(
   *   (err) => `Error: ${err}`,
   *   (val) => `Value: ${val}`
   * ) // "Value: 42"
   *
   * err("Not a number").match(
   *   (err) => `Error: ${err}`,
   *   (val) => `Value: ${val}`
   * ) // "Error: Not a number"
   * ```
   */
  match: <U>(onOk: (value: T) => U, onErr: (error: E) => U) => U;

  /**
   * Extracts the Ok value from the Result, or returns a fallback value if Err.
   *
   * @param fallback - Function that takes the Err value and returns a default value of type T
   * @returns The Ok value if present, otherwise the result of the fallback function
   *
   * @example
   * ```typescript
   * ok(42).getOrElse((err) => 0)           // 42
   * err("error").getOrElse((err) => 0)       // 0
   * ```
   */
  getOrElse: (fallback: (error: E) => T) => T;

  /**
   * Converts the Result to a Result type, which is an object with `ok` and `error` or `value` properties.
   *
   * @returns A Result object representing the Result's state
   *
   * @example
   * ```typescript
   * const result = ok(42).toObject();
   * console.log(result.ok); // true
   * console.log(result.value); // 42
   *
   * const errorResult = err("error").toObject();
   * console.log(errorResult.ok); // false
   * console.log(errorResult.error); // "error"
   * ```
   */
  toObject: () => ResultObject<T, E>;
};

export function createResult<T, E>(value: ResultValue<T, E>): Result<T, E> {
  const result: Result<T, E> = {
    filterOrElse: ((predicate: (value: T) => boolean, onErr: (value: T) => unknown) =>
      result.match(
        (value) => (predicate(value) ? result : createResult({ err: onErr(value) })),
        () => result,
      )) as Result<T, E>["filterOrElse"],

    map: <U>(mapper: (value: T) => U): Result<U, E> =>
      result.flatMap((value) => createResult({ ok: mapper(value) })),

    mapErr: <F>(mapper: (error: E) => F) =>
      result.match(
        () => forceCast<T, E, T, F>(result),
        (error) => createResult<T, F>({ err: mapper(error) }),
      ),

    orElse: <EE>(fallback: (error: E) => Result<T, EE>) =>
      result.match(
        () => forceCast<T, E, T, E | EE>(result),
        (error) => forceCast<T, EE, T, E | EE>(fallback(error)),
      ),

    ap: function <EE, A, U>(this: Result<(a: A) => U, E>, arg: Result<A, EE>) {
      return this.flatMap((fn) => arg.map((value) => fn(value)));
    },

    swap: () =>
      result.match(
        (value) => createResult<E, T>({ err: value }),
        (error) => createResult<E, T>({ ok: error }),
      ),

    zip: <EE, A>(resultA: Result<A, EE>) =>
      result.map((value) => (a: A) => [value, a] as const).ap(resultA),

    flatten: function <EE, U>(this: Result<Result<U, EE>, E>) {
      return this.flatMap((value) => value);
    },

    flatMap: <EE, U>(mapper: (value: T) => Result<U, EE>) =>
      result.match(
        (value) => forceCast<U, EE, U, EE | E>(mapper(value)),
        () => forceCast<T, E, U, E | EE>(result),
      ),

    tap: (sideEffect) => {
      result.match(sideEffect, () => {});
      return result;
    },

    tapErr: (sideEffect) => {
      result.match(() => {}, sideEffect);
      return result;
    },

    match: <U>(onOk: (value: T) => U, onErr: (error: E) => U) =>
      isErr(value) ? onErr(value.err) : onOk(value.ok),

    getOrElse: (fallback) =>
      result.match(
        (value) => value,
        (error) => fallback(error),
      ),

    toObject: () =>
      result.match<ResultObject<T, E>>(
        (value) => ({
          ok: true,
          value,
        }),
        (error) => ({
          ok: false,
          error,
        }),
      ),
  };

  return result;
}

function isErr<T, E>(value: ResultValue<T, E>): value is Err<E> {
  return typeof value === "object" && "err" in value;
}

function forceCast<T, E, TT, EE>(result: Result<T, E>) {
  return result as unknown as Result<TT, EE>;
}
