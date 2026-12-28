---
description: Learn how to use TaskResult in TypeScript for lazy asynchronous computations with explicit typed errors.
---

# `TaskResult<T, E>`

`TaskResult<T, E>` represents a **lazy asynchronous computation** that can succeed with a value of type `T` or fail with an error of type `E`.

It combines the laziness of `Task` with the error handling of `Result` - think of it as a `() => Promise<Result<T, E>>`.

## Why TaskResult?

Most real-world async operations can fail: API calls, file reads, database queries. `TaskResult` lets you:

- **Compose** fallible async operations with `flatMap`
- **Handle errors** in a type-safe way - the error type `E` is always visible
- **Stay lazy** - nothing executes until you call `.run()`

```ts
import { type TaskResult } from "ok-fp";

// A plain Promise hides what can go wrong:
async function unsafeFetch(url: string): Promise<User> { /* ... */ }

// TaskResult makes it explicit:
function safeFetch(url: string): TaskResult<User, HttpError> { /* ... */ }
```

## Basic Usage

### Creating a TaskResult

```ts
import { TaskResult, ok, task, taskErr, taskOk } from "ok-fp";

const success = taskOk(42);          // TaskResult<number, never> - resolves to Ok(42)
const failure = taskErr("not found");   // TaskResult<never, string> - resolves to Err("not found")

// Wrap an existing Result
const fromE = TaskResult.fromResult(ok(10)); // TaskResult<number, never>

// Wrap a Task (no expected failures)
const fromT = TaskResult.fromTask(task(5));   // TaskResult<number, never>

// Wrap a Promise-returning thunk that may reject
const safe = TaskResult.fromPromise(
  () => fetch("/api/user").then((r) => r.json()),
  (err) => `Fetch failed: ${err}`,
); // TaskResult<unknown, string>
```

### Transforming and Chaining

```ts
import { TaskResult, taskErr, taskOk } from "ok-fp";

type User = { id: string; name: string };

const fetchUser = (id: string) =>
  TaskResult.fromPromise(
    () => fetch(`/api/users/${id}`).then((r) => r.json() as Promise<User>),
    (err) => `Fetch failed: ${err}`,
  );

const greeting = fetchUser("a-001")
  .map((user) => user.name)            // transform the success value
  .map((name) => `Hello, ${name}!`);  // chain another transformation

const result = await greeting.run(); // Result<string, string>
```

### Error Handling

```ts
import { taskErr, taskOk } from "ok-fp";

const result = await taskErr<string, number>("not found")
  .orElse(() => taskOk(0))  // recover from Err
  .run(); // Ok(0)

const matched = await taskErr("error")
  .match(
    (val) => `Got: ${val}`,
    (err) => `Failed: ${err}`,
  )
  .run(); // "Failed: error"
```

### Running a TaskResult

```ts
import { taskErr, taskOk } from "ok-fp";

const result = await taskOk(42).run(); // Result<number, never> → Ok(42)
const error = await taskErr("oops").run(); // Result<never, string> → Err("oops")
```

---

## API Reference

### Construct

#### taskOk

```ts
taskOk<T, E = never>(value: T): TaskResult<T, E>
```

Create a TaskResult that resolves to `Ok` with the provided value.

```ts
import { taskOk } from "ok-fp";

taskOk(42); // TaskResult<number, never>
taskOk("hello"); // TaskResult<string, never>
```

---

#### taskErr

```ts
taskErr<E, T = never>(error: E): TaskResult<T, E>
```

Create a TaskResult that resolves to `Err` with the provided error.

```ts
import { taskErr } from "ok-fp";

taskErr("not found"); // TaskResult<never, string>
taskErr(404); // TaskResult<never, number>
```

---

#### TaskResult.fromResult

```ts
TaskResult.fromResult<T, E>(result: Result<T, E>): TaskResult<T, E>
```

Lift an existing `Result` into a `TaskResult`.

```ts
import { TaskResult, err, ok } from "ok-fp";

TaskResult.fromResult(ok(42));         // TaskResult<number, never>
TaskResult.fromResult(err("error"));     // TaskResult<never, string>
```

---

#### TaskResult.fromTask

```ts
TaskResult.fromTask<T, E = never>(t: Task<T>): TaskResult<T, E>
```

Lift a `Task` (which has no expected failures) into a `TaskResult` that resolves to `Ok` when the Task completes.

```ts
import { TaskResult, task } from "ok-fp";

TaskResult.fromTask(task(5));  // TaskResult<number, never> - Ok(5) once the Task completes
```

---

#### TaskResult.fromPromise

```ts
TaskResult.fromPromise<T>(thunk: () => Promise<T>): TaskResult<T, unknown>
TaskResult.fromPromise<T, E>(
  thunk: () => Promise<T>,
  onThrow: (err: unknown) => E,
): TaskResult<T, E>
```

Create a TaskResult from a lazy Promise-returning thunk. The thunk is not called until `.run()` is invoked. A
rejection becomes `Err`: when `onThrow` is omitted the rejected value is preserved as `unknown`.

```ts
import { TaskResult } from "ok-fp";

TaskResult.fromPromise(() => fetch("/api/data").then((r) => r.json()));
// Ok(data) or Err(unknown)

TaskResult.fromPromise(
  () => fetch("/api/data").then((r) => r.json()),
  (err) => `Request failed: ${err}`,
);
// Ok(data) or Err("Request failed: ...")
```

---

### Transform

#### map

```ts
map<U>(mapper: (value: T) => U): TaskResult<U, E>
```

Transform the `Ok` value. If this resolves to `Err`, the mapper is not called.

```ts
import { taskErr, taskOk } from "ok-fp";

taskOk(5).map((n) => n * 2);          // resolves to Ok(10)
taskErr("error").map((n) => n * 2);      // resolves to Err("error")
```

---

#### mapErr

```ts
mapErr<F>(mapper: (error: E) => F): TaskResult<T, F>
```

Transform the `Err` value. If this resolves to `Ok`, the mapper is not called.

```ts
import { taskOk } from "ok-fp";

taskOk(42).mapErr((e) => `mapped: ${e}`);     // resolves to Ok(42)
```

---

#### filterOrElse

```ts
filterOrElse<F>(predicate: (value: T) => boolean, onErr: (value: T) => F): TaskResult<T, E | F>
filterOrElse<U extends T, F>(
  predicate: (value: T) => value is U,
  onErr: (value: T) => F,
): TaskResult<U, E | F>
```

Keep the Ok value only if the predicate holds. Resolves to Err with the provided error otherwise. `onErr`
receives the rejected value. When the predicate is a type guard, the Ok type is narrowed.

```ts
import { taskErr, taskOk } from "ok-fp";

taskOk<number, string>(5).filterOrElse(
  (n) => n > 3,
  () => "too small",
); // resolves to Ok(5)

taskOk<number, string>(2).filterOrElse(
  (n) => n > 3,
  () => "too small",
); // resolves to Err("too small")

taskErr<string, number>("error").filterOrElse(
  (n) => n > 3,
  () => "too small",
); // resolves to Err("error")

// Narrowing a nullable value
taskOk<string | undefined, string>(undefined).filterOrElse(
  (v): v is string => v !== undefined,
  () => "missing",
); // resolves to Err("missing"), typed TaskResult<string, string>
```

---

#### flatMap

```ts
flatMap<EE, U>(mapper: (value: T) => TaskResult<U, EE>): TaskResult<U, E | EE>
```

Chain TaskResult-returning operations together. Short-circuits to `Err` if this resolves to `Err`.

```ts
import { TaskResult, taskErr, taskOk } from "ok-fp";

taskOk(10).flatMap((x) => taskOk(x * 2));  // resolves to Ok(20)
taskErr("error").flatMap((x) => taskOk(x));   // resolves to Err("error")

// Real-world: chain two async steps
const fetchProfile = (id: string) =>
  TaskResult.fromPromise(() => fetch(`/api/profile/${id}`).then((r) => r.json()), String);

taskOk("user-1").flatMap(fetchProfile);
```

---

#### flatten

```ts
flatten(): TaskResult<U, E | EE>  // where this is TaskResult<TaskResult<U, EE>, E>
```

Remove one level of nesting from a nested `TaskResult`.

```ts
import { taskErr, taskOk } from "ok-fp";

taskOk(taskOk(42)).flatten();          // resolves to Ok(42)
taskOk(taskErr("inner error")).flatten(); // resolves to Err("inner error")
```

---

#### orElse

```ts
orElse<EE>(fallback: (error: E) => TaskResult<T, EE>): TaskResult<T, E | EE>
```

Return this `TaskResult` if it resolves to `Ok`, otherwise recover with the fallback.

```ts
import { taskErr, taskOk } from "ok-fp";

taskOk(42).orElse(() => taskOk(0)).run();       // Ok(42)
taskErr<string, number>("error").orElse(() => taskOk(0)).run(); // Ok(0)
taskErr("error").orElse(() => taskErr("still bad")).run(); // Err("still bad")
```

---

### Combine

#### zip

```ts
zip<EE, A>(other: TaskResult<A, EE>): TaskResult<readonly [T, A], E | EE>
```

Combine two `TaskResult` values into a tuple. Both are run concurrently. Returns the first `Err` if either fails.

```ts
import { taskErr, taskOk } from "ok-fp";

taskOk("Alice").zip(taskOk(30));     // resolves to Ok(["Alice", 30])
taskOk("Alice").zip(taskErr("No age")); // resolves to Err("No age")
```

---

#### ap

```ts
ap<EE, A, U>(this: TaskResult<(a: A) => U, E>, arg: TaskResult<A, EE>): TaskResult<U, E | EE>
```

Apply a function wrapped in a `TaskResult` to a value wrapped in a `TaskResult`. Both are run concurrently.

```ts
import { taskErr, taskOk } from "ok-fp";

const add = (x: number) => (y: number) => x + y;
taskOk(add(5)).ap(taskOk(3));    // resolves to Ok(8)
taskOk(add(5)).ap(taskErr("err")); // resolves to Err("err")
```

---

#### tap

```ts
tap(sideEffect: (value: T) => unknown): TaskResult<T, E>
```

Run a side effect with the `Ok` value. Returns the original `TaskResult` unchanged.

```ts
import { taskErr, taskOk } from "ok-fp";

await taskOk(42).tap((v) => console.log("value:", v)).run();
// logs "value: 42", resolves to Ok(42)

await taskErr("error").tap((v) => console.log("value:", v)).run();
// no log, resolves to Err("error")
```

---

#### tapErr

```ts
tapErr(sideEffect: (error: E) => unknown): TaskResult<T, E>
```

Run a side effect with the `Err` value. Returns the original `TaskResult` unchanged.

```ts
import { taskErr, taskOk } from "ok-fp";

await taskErr("error").tapErr((e) => console.error("error:", e)).run();
// logs "error: error", resolves to Err("error")

await taskOk(42).tapErr((e) => console.error("error:", e)).run();
// no log, resolves to Ok(42)
```

---

### Inspect

#### match

```ts
match<U>(onOk: (value: T) => U, onErr: (error: E) => U): Task<U>
```

Pattern match on the resolved `Result`. Returns the result wrapped in a `Task`.

```ts
import { taskErr, taskOk } from "ok-fp";

await taskOk(5).match((x) => x * 2, () => 0).run();     // 10
await taskErr("error").match((x) => x * 2, () => 0).run(); // 0
```

---

#### getOrElse

```ts
getOrElse(fallback: (error: E) => T): Task<T>
```

Extract the `Ok` value, or return a fallback computed from the `Err`. Returns the result wrapped in a `Task`.

```ts
import { taskErr, taskOk } from "ok-fp";

await taskOk(42).getOrElse(() => 0).run();      // 42
await taskErr("error").getOrElse(() => 0).run();   // 0
```

---

#### run

```ts
run(): Promise<Result<T, E>>
```

Execute the `TaskResult` and return the resulting Promise. Nothing runs until this is called.

```ts
import { taskErr, taskOk } from "ok-fp";

const result = await taskOk(42).run(); // Ok(42)
const error = await taskErr("oops").run(); // Err("oops")
```

---

### Helpers

#### map2

```ts
map2<A, EA, B, EB, C>(
  taskResultA: TaskResult<A, EA>,
  taskResultB: TaskResult<B, EB>,
  f: (a: A, b: B) => C,
): TaskResult<C, EA | EB>
```

Run two TaskResults concurrently and map their Ok values with a pure function. Returns the first Err if either
input is Err.

```ts
import { map2, taskOk } from "ok-fp";

await map2(taskOk(2), taskOk(3), (a, b) => a * b).run(); // Ok(6)
```

---

#### map3

```ts
map3<A, EA, B, EB, C, EC, D>(
  taskResultA: TaskResult<A, EA>,
  taskResultB: TaskResult<B, EB>,
  taskResultC: TaskResult<C, EC>,
  f: (a: A, b: B, c: C) => D,
): TaskResult<D, EA | EB | EC>
```

Run three TaskResults concurrently and map their Ok values with a pure function. Returns the first Err if any
input is Err.

```ts
import { map3, taskOk } from "ok-fp";

await map3(
  taskOk(2),
  taskOk(3),
  taskOk(4),
  (a, b, c) => a * b * c,
).run(); // Ok(24)
```

---

#### flatMap2

```ts
flatMap2<A, EA, B, EB, C, EC>(
  taskResultA: TaskResult<A, EA>,
  taskResultB: TaskResult<B, EB>,
  f: (a: A, b: B) => TaskResult<C, EC>,
): TaskResult<C, EA | EB | EC>
```

Run two TaskResults concurrently, map their Ok values to another TaskResult, then flatten the result. Returns the
first Err from the inputs or the returned TaskResult.

```ts
import { flatMap2, taskOk } from "ok-fp";

await flatMap2(taskOk(2), taskOk(3), (a, b) => taskOk(a * b)).run(); // Ok(6)
```

---

#### flatMap3

```ts
flatMap3<A, EA, B, EB, C, EC, D, ED>(
  taskResultA: TaskResult<A, EA>,
  taskResultB: TaskResult<B, EB>,
  taskResultC: TaskResult<C, EC>,
  f: (a: A, b: B, c: C) => TaskResult<D, ED>,
): TaskResult<D, EA | EB | EC | ED>
```

Run three TaskResults concurrently, map their Ok values to another TaskResult, then flatten the result. Returns the
first Err from the inputs or the returned TaskResult.

```ts
import { flatMap3, taskOk } from "ok-fp";

await flatMap3(
  taskOk(2),
  taskOk(3),
  taskOk(4),
  (a, b, c) => taskOk(a * b * c),
).run(); // Ok(24)
```

---

#### TaskResult.all

```ts
TaskResult.all<T, E>(
  taskResults: TaskResult<T, E>[],
): TaskResult<T[], E>
```

Run all `TaskResult` values concurrently and collect their `Ok` values into an array. Returns the first `Err` if any fails.
::: tip Prefer the free function
`allTaskResults(taskResults)` is equivalent to `TaskResult.all(taskResults)` and is recommended for most call sites.
:::

```ts
import { allTaskResults, taskErr, taskOk } from "ok-fp";

await allTaskResults([taskOk(1), taskOk(2), taskOk(3)]).run(); // Ok([1, 2, 3])
await allTaskResults([taskOk(1), taskErr("err"), taskOk(3)]).run(); // Err("err")
```
