---
description: Learn how to use Task in TypeScript for lazy, composable asynchronous computations with no expected error channel.
---

# `Task<T>`

`Task<T>` represents a **lazy asynchronous computation with no expected error channel**. When it completes, it produces
a value of type `T`. Only unexpected errors (defects) can make it reject, see [Two Types of Errors](/two-types-of-errors).

Where `Option` models a value that may be absent and `Either` models a computation that may fail, `Task` models a
value that is not available yet. For computations that can fail, or to wrap a Promise-returning function, use
[`TaskEither<E, T>`](/task-either).

## Why Task?

- **Lazy** - a Task is a description of a computation, like a recipe. Building it costs nothing, and nothing happens
  until you call `.run()`.
- **Composable** - chain, combine, and transform Tasks before executing, just like `Option` and `Either`.
- **No failure channel** - the type says there are no expected failures to handle.
- **Reusable** - running the same Task twice repeats the computation.

```ts
import { Task } from "ok-fp";

// Describe the computation. Nothing runs yet:
const delayed = Task.fromCallback<number>((resolve) => setTimeout(() => resolve(1), 100))
  .map((n) => n + 1);

// Execute it, as many times as you like:
await delayed.run(); // 2
await delayed.run(); // 2, runs the computation again
```

## Basic Usage

### Creating a Task

```ts
import { Task, task } from "ok-fp";

const immediate = task(42); // Task<number> - wraps a plain value
const delayed = Task.fromCallback<number>((resolve) => setTimeout(() => resolve(42), 100)); // Task<number>
```

### Transforming and Chaining

```ts
import { Task } from "ok-fp";

const delay = <T>(value: T, ms: number) =>
  Task.fromCallback<T>((resolve) => setTimeout(() => resolve(value), ms));

const userName = delay({ id: "u-1" }, 100)
  .flatMap((session) => delay({ name: `user ${session.id}` }, 100)) // chain async steps
  .map((user) => user.name); // transform the result

await userName.run(); // executes only here
```

### Running a Task

```ts
import { task } from "ok-fp";

const t = task(42);
const result = await t.run(); // 42
```

---

## API Reference

### Construct

#### task

```ts
task<T>(value: T): Task<T>
```

Create a Task that immediately resolves with the provided value.

```ts
import { task } from "ok-fp";

task(42); // Task<number>
task("hello"); // Task<string>
```

---

#### Task.fromCallback

```ts
Task.fromCallback<T>(register: (resolve: (value: T) => void) => void): Task<T>
```

Create a Task from a callback-style function. The function is not called until `.run()` is invoked, and is called
again on every `.run()`. A Task has no expected error channel, so there is no reject path. To wrap a Promise that may reject, use
`TaskEither.fromPromise`.

::: warning
`register` must not be `async`. TypeScript accepts an `async` function here, but its returned Promise is ignored: if it
rejects, `.run()` stays pending and the rejection is unhandled. A synchronous throw in `register` makes `.run()`
reject. For fallible async work, use `TaskEither.fromPromise`.
:::

```ts
import { Task } from "ok-fp";

const delayed = Task.fromCallback<number>((resolve) => setTimeout(() => resolve(42), 100));
await delayed.run(); // 42
```

---

### Transform

#### map

```ts
map<U>(mapper: (value: T) => U): Task<U>
```

Transform the value produced by the Task using a mapping function.

```ts
import { task } from "ok-fp";

task(5).map((n) => n * 2); // Task<number> - resolves to 10
await task(5).map((n) => n * 2).run(); // 10
```

---

#### flatMap

```ts
flatMap<U>(mapper: (value: T) => Task<U>): Task<U>
```

Chain Task-returning operations together. The next Task is only created after the previous one resolves.

```ts
import { Task, task } from "ok-fp";

await task(10).flatMap((x) => task(x * 2)).run(); // 20

const delayedDouble = (n: number) => Task.fromCallback<number>((resolve) => setTimeout(() => resolve(n * 2), 100));
await task(21).flatMap(delayedDouble).run(); // 42
```

---

#### flatten

```ts
flatten(): Task<U>  // where this is Task<Task<U>>
```

Remove one level of nesting from a nested Task.

```ts
import { task } from "ok-fp";

await task(task(42)).flatten().run(); // 42
```

---

### Combine

#### zip

```ts
zip<A>(taskA: Task<A>): Task<readonly [T, A]>
```

Combine two Tasks into a tuple. Both Tasks are run concurrently.

```ts
import { task } from "ok-fp";

await task("Alice").zip(task(30)).run(); // ["Alice", 30]
```

---

#### ap

```ts
ap<A, U>(this: Task<(arg: A) => U>, arg: Task<A>): Task<U>
```

Apply a function wrapped in a Task to a value wrapped in a Task. Both Tasks are run concurrently.

```ts
import { task } from "ok-fp";

const add = (x: number) => (y: number) => x + y;
await task(add(5)).ap(task(3)).run(); // 8
```

---

#### tap

```ts
tap(sideEffect: (value: T) => unknown): Task<T>
```

Run a side effect with the resolved value. Returns the original Task unchanged.

```ts
import { task } from "ok-fp";

await task(42)
  .tap((v) => console.log("value:", v)) // logs "value: 42"
  .run(); // 42
```

---

### Inspect

#### run

```ts
run(): Promise<T>
```

Execute the Task and return the resulting Promise. Nothing runs until this is called.

```ts
import { task } from "ok-fp";

const result = await task(42).run(); // 42
```

---

### Helpers

#### map2

```ts
map2<A, B, C>(
  taskA: Task<A>,
  taskB: Task<B>,
  f: (a: A, b: B) => C,
): Task<C>
```

Run two Tasks concurrently and map their values with a pure function.

```ts
import { map2, task } from "ok-fp";

await map2(task(2), task(3), (a, b) => a * b).run(); // 6
```

---

#### map3

```ts
map3<A, B, C, D>(
  taskA: Task<A>,
  taskB: Task<B>,
  taskC: Task<C>,
  f: (a: A, b: B, c: C) => D,
): Task<D>
```

Run three Tasks concurrently and map their values with a pure function.

```ts
import { map3, task } from "ok-fp";

await map3(task(2), task(3), task(4), (a, b, c) => a * b * c).run(); // 24
```

---

#### flatMap2

```ts
flatMap2<A, B, C>(
  taskA: Task<A>,
  taskB: Task<B>,
  f: (a: A, b: B) => Task<C>,
): Task<C>
```

Run two Tasks concurrently, map their values to another Task, then flatten the result.

```ts
import { flatMap2, task } from "ok-fp";

await flatMap2(task(2), task(3), (a, b) => task(a * b)).run(); // 6
```

---

#### flatMap3

```ts
flatMap3<A, B, C, D>(
  taskA: Task<A>,
  taskB: Task<B>,
  taskC: Task<C>,
  f: (a: A, b: B, c: C) => Task<D>,
): Task<D>
```

Run three Tasks concurrently, map their values to another Task, then flatten the result.

```ts
import { flatMap3, task } from "ok-fp";

await flatMap3(task(2), task(3), task(4), (a, b, c) => task(a * b * c)).run(); // 24
```

---

#### Task.all

```ts
Task.all<T>(tasks: Task<T>[]): Task<T[]>
```

Run all Tasks concurrently and collect their results into an array.
::: tip Prefer the free function
`allTasks(tasks)` is equivalent to `Task.all(tasks)` and is recommended for most call sites.
:::

```ts
import { allTasks, task } from "ok-fp";

await allTasks([task(1), task(2), task(3)]).run(); // [1, 2, 3]
```
