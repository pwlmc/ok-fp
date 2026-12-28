import { err, ok } from "../result/constructors.js";
import type { Result } from "../result/result.js";
import { createTask, type Task } from "../task/task.js";
import type { TaskResultValue } from "./model.js";

export type TaskResult<T, E> = {
  /**
   * Filters the Ok value based on a predicate function.
   * If this TaskResult resolves to Err, the predicate is not called.
   *
   * When the predicate is a type guard, the Ok type is narrowed.
   *
   * @typeParam U - The narrowed Ok type when the predicate is a type guard
   * @typeParam F - The type of the error produced when the predicate fails
   * @param predicate - Function that tests the Ok value
   * @param onErr - Function that receives the Ok value and provides the error when predicate fails
   * @returns The same TaskResult if Err or predicate passes, otherwise Err with the provided error
   *
   * @example
   * ```typescript
   * const isPositive = (n: number) => n > 0;
   * taskOk(5).filterOrElse(isPositive, () => "Must be positive").run()  // Promise<Ok(5)>
   * taskOk(-3).filterOrElse(isPositive, () => "Must be positive").run() // Promise<Err("Must be positive")>
   * ```
   */
  filterOrElse: {
    <U extends T, F>(
      predicate: (value: T) => value is U,
      onErr: (value: T) => F,
    ): TaskResult<U, E | F>;
    <F>(predicate: (value: T) => boolean, onErr: (value: T) => F): TaskResult<T, E | F>;
  };

  /**
   * Transforms the Ok value using a mapping function.
   * If this TaskResult resolves to Err, the mapper is not called.
   *
   * @typeParam U - The type of the transformed value
   * @param mapper - Function to transform the Ok value
   * @returns New TaskResult with the transformed Ok value, or the same Err if error
   *
   * @example
   * ```typescript
   * taskOk(5).map(x => x * 2).run()         // Promise<Ok(10)>
   * taskErr("error").map(x => x * 2).run()     // Promise<Err("error")>
   * ```
   */
  map: <U>(mapper: (value: T) => U) => TaskResult<U, E>;

  /**
   * Transforms the Err value using a mapping function.
   * If this TaskResult resolves to Ok, the mapper is not called.
   *
   * @typeParam F - The type of the transformed error
   * @param mapper - Function to transform the Err value
   * @returns New TaskResult with the transformed Err value, or the same Ok if success
   *
   * @example
   * ```typescript
   * taskErr("error").mapErr(e => `mapped: ${e}`).run()  // Promise<Err("mapped: error")>
   * taskOk(42).mapErr(e => `mapped: ${e}`).run()     // Promise<Ok(42)>
   * ```
   */
  mapErr: <F>(mapper: (error: E) => F) => TaskResult<T, F>;

  /**
   * Applies a function wrapped in a TaskResult to a value wrapped in a TaskResult.
   * Both TaskResults are run concurrently.
   *
   * @typeParam EE - Err type of the argument TaskResult
   * @typeParam A - The type of the argument value
   * @typeParam U - The type of the function's return value
   * @param arg - TaskResult containing the argument to apply the function to
   * @returns TaskResult containing the function result, or the first Err if any is Err
   *
   * @example
   * ```typescript
   * const add = (x: number) => (y: number) => x + y;
   * taskOk(add(5)).ap(taskOk(3)).run()    // Promise<Ok(8)>
   * taskOk(add(5)).ap(taskErr("err")).run()  // Promise<Err("err")>
   * ```
   */
  ap: <EE, A, U>(this: TaskResult<(a: A) => U, E>, arg: TaskResult<A, EE>) => TaskResult<U, E | EE>;

  /**
   * Combines this TaskResult with another TaskResult into a tuple.
   * Both TaskResults are run concurrently.
   *
   * @typeParam EE - Err type of the other TaskResult
   * @typeParam A - Ok type of the other TaskResult
   * @param other - The TaskResult to combine with this one
   * @returns TaskResult containing a tuple of both Ok values, or the first Err
   *
   * @example
   * ```typescript
   * taskOk("Alice").zip(taskOk(30)).run()       // Promise<Ok(["Alice", 30])>
   * taskOk("Alice").zip(taskErr("No age")).run()   // Promise<Err("No age")>
   * ```
   */
  zip: <EE, A>(other: TaskResult<A, EE>) => TaskResult<readonly [T, A], E | EE>;

  /**
   * Flattens a nested TaskResult structure by removing one level of nesting.
   *
   * @typeParam EE - Err type of the inner TaskResult
   * @typeParam U - Ok type of the inner TaskResult
   * @returns The inner TaskResult if this TaskResult is Ok, otherwise this Err unchanged
   *
   * @example
   * ```typescript
   * taskOk(taskOk(42)).flatten().run()            // Promise<Ok(42)>
   * taskOk(taskErr("inner error")).flatten().run()   // Promise<Err("inner error")>
   * ```
   */
  flatten: <EE, U>(this: TaskResult<TaskResult<U, EE>, E>) => TaskResult<U, E | EE>;

  /**
   * Chains TaskResult-returning operations together (monadic bind).
   * If this TaskResult resolves to Err, the mapper is not called.
   *
   * @typeParam EE - The error type of the TaskResult returned by the mapper
   * @typeParam U - The success type of the TaskResult returned by the mapper
   * @param mapper - Function that takes a Ok value and returns a TaskResult
   * @returns The TaskResult returned by mapper if this is Ok, otherwise this Err unchanged
   *
   * @example
   * ```typescript
   * taskOk(10).flatMap(x => taskOk(x * 2)).run()  // Promise<Ok(20)>
   * taskErr("error").flatMap(x => taskOk(x)).run()   // Promise<Err("error")>
   * ```
   */
  flatMap: <EE, U>(mapper: (value: T) => TaskResult<U, EE>) => TaskResult<U, E | EE>;

  /**
   * Performs a side effect with the Ok value, returning the original TaskResult unchanged.
   * If this TaskResult resolves to Err, the side effect is not executed.
   *
   * @param sideEffect - Function to execute with the Ok value (return value is ignored)
   * @returns The same TaskResult instance unchanged
   *
   * @example
   * ```typescript
   * taskOk(42).tap(v => console.log(v)).run()    // Logs: 42, resolves to Ok(42)
   * taskErr("error").tap(v => console.log(v)).run() // No log, resolves to Err("error")
   * ```
   */
  tap: (sideEffect: (value: T) => unknown) => TaskResult<T, E>;

  /**
   * Performs a side effect with the Err value, returning the original TaskResult unchanged.
   * If this TaskResult resolves to Ok, the side effect is not executed.
   *
   * @param sideEffect - Function to execute with the Err value (return value is ignored)
   * @returns The same TaskResult instance unchanged
   *
   * @example
   * ```typescript
   * taskErr("error").tapErr(e => console.log(e)).run()  // Logs: "error", resolves to Err("error")
   * taskOk(42).tapErr(e => console.log(e)).run()     // No log, resolves to Ok(42)
   * ```
   */
  tapErr: (sideEffect: (error: E) => unknown) => TaskResult<T, E>;

  /**
   * Pattern matches on the resolved Result, executing different functions based on its state.
   * Returns the result wrapped in a Task.
   *
   * @typeParam U - The return type of both matcher functions
   * @param onOk - Function to execute if resolved Result is Ok
   * @param onErr - Function to execute if resolved Result is Err
   * @returns Task that resolves with the result of the executed function
   *
   * @example
   * ```typescript
   * await taskOk(5).match(x => x * 2, () => 0).run()      // 10
   * await taskErr("error").match(x => x * 2, () => 0).run()  // 0
   * ```
   */
  match: <U>(onOk: (value: T) => U, onErr: (error: E) => U) => Task<U>;

  /**
   * Extracts the Ok value, or returns a fallback value if Err.
   * Returns the result wrapped in a Task.
   *
   * @param fallback - Function that takes the Err value and returns a default value of type T
   * @returns Task that resolves with the Ok value or the fallback
   *
   * @example
   * ```typescript
   * await taskOk(42).getOrElse(() => 0).run()          // 42
   * await taskErr("error").getOrElse(() => 0).run()       // 0
   * ```
   */
  getOrElse: (fallback: (error: E) => T) => Task<T>;

  /**
   * Returns this TaskResult if it resolves to Ok, otherwise returns the result of the fallback function.
   *
   * @typeParam EE - The type of the error in the fallback TaskResult
   * @param fallback - Function that takes the Err value and returns an alternative TaskResult
   * @returns This TaskResult if Ok, otherwise the TaskResult returned by the fallback function
   *
   * @example
   * ```typescript
   * taskOk(42).orElse(() => taskOk(0)).run()          // Promise<Ok(42)>
   * taskErr<string, number>("error").orElse(() => taskOk(0)).run()       // Promise<Ok(0)>
   * ```
   */
  orElse: <EE>(fallback: (error: E) => TaskResult<T, EE>) => TaskResult<T, E | EE>;

  /**
   * Executes the TaskResult and returns the resulting Promise.
   *
   * @returns A Promise that resolves with the Result value
   *
   * @example
   * ```typescript
   * const result = await taskOk(42).run(); // Result<number, never>
   * ```
   */
  run: () => Promise<Result<T, E>>;
};

export function createTaskResult<T, E>(thunk: TaskResultValue<T, E>): TaskResult<T, E> {
  const te: TaskResult<T, E> = {
    filterOrElse: ((predicate: (value: T) => boolean, onErr: (value: T) => unknown) =>
      createTaskResult<T, unknown>(() =>
        thunk().then((result) => result.filterOrElse(predicate, onErr)),
      )) as TaskResult<T, E>["filterOrElse"],

    map: <U>(mapper: (value: T) => U): TaskResult<U, E> =>
      te.flatMap((okVal) => createTaskResult(() => Promise.resolve(ok<U, E>(mapper(okVal))))),

    mapErr: <F>(mapper: (errVal: E) => F): TaskResult<T, F> =>
      createTaskResult<T, F>(() =>
        thunk().then((result) =>
          result.match(
            (okVal) => ok<T, F>(okVal),
            (errVal) => err<F, T>(mapper(errVal)),
          ),
        ),
      ),

    ap: function <EE, A, U>(
      this: TaskResult<(a: A) => U, E>,
      arg: TaskResult<A, EE>,
    ): TaskResult<U, E | EE> {
      return createTaskResult<U, E | EE>(() =>
        Promise.all([this.run(), arg.run()]).then(
          ([resultFn, resultA]) =>
            (resultFn as Result<(a: A) => U, E>).ap(resultA as Result<A, EE>) as Result<U, E | EE>,
        ),
      );
    },

    zip: <EE, A>(other: TaskResult<A, EE>): TaskResult<readonly [T, A], E | EE> =>
      te.map((value) => (a: A) => [value, a] as const).ap(other),

    flatten: function <EE, U>(this: TaskResult<TaskResult<U, EE>, E>): TaskResult<U, E | EE> {
      return this.flatMap((value) => value);
    },

    flatMap: <EE, U>(mapper: (okVal: T) => TaskResult<U, EE>): TaskResult<U, E | EE> =>
      createTaskResult<U, E | EE>(() =>
        thunk().then((result) =>
          result.match<Promise<Result<U, E | EE>>>(
            (okVal) => mapper(okVal).run() as Promise<Result<U, E | EE>>,
            (errVal) => Promise.resolve(err<E | EE, U>(errVal)),
          ),
        ),
      ),

    tap: (sideEffect: (value: T) => unknown): TaskResult<T, E> =>
      createTaskResult(() =>
        thunk().then((result) => {
          result.tap(sideEffect);
          return result;
        }),
      ),

    tapErr: (sideEffect: (errVal: E) => unknown): TaskResult<T, E> =>
      createTaskResult(() =>
        thunk().then((result) => {
          result.match(() => {}, sideEffect);
          return result;
        }),
      ),

    match: <U>(onOk: (value: T) => U, onErr: (error: E) => U): Task<U> =>
      createTask(() => thunk().then((result) => result.match(onOk, onErr))),

    getOrElse: (fallback: (error: E) => T): Task<T> =>
      createTask(() => thunk().then((result) => result.getOrElse(fallback))),

    orElse: <EE>(fallback: (errVal: E) => TaskResult<T, EE>): TaskResult<T, E | EE> =>
      createTaskResult<T, E | EE>(() =>
        thunk().then((result) =>
          result.match<Promise<Result<T, E | EE>>>(
            () => Promise.resolve(result as unknown as Result<T, E | EE>),
            (errVal) => fallback(errVal).run() as Promise<Result<T, E | EE>>,
          ),
        ),
      ),

    run: () => thunk(),
  };

  return te;
}
