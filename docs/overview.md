---
description: >-
  Learn what effect data types are, why they are called that, and how Option, Result, Validation,
  Task, and TaskResult in OK-FP use them.
---

# Overview

## What are Effect Data Types?

A plain value like `number` or `string` says nothing about what it took to get it. Real programs do more than produce
values: the value may be **absent**, the computation may **fail**, or the result may arrive **later**. These extra
concerns are called *effects*.

An **Effect Data Type** describes both the data and the effect. Instead of returning a bare `T` and leaving the effect
implicit, an Effect Data Type makes it explicit and type-safe.

## Effect Data Types in OK-FP

### `Option<T>`

A value that might not exist, a type-safe alternative to `null` checks. See [`Option<T>`](/option).

```ts
import { some } from "ok-fp";

some("Alice")
  .map((name) => `Hello, ${name}!`)
  .getOrElse(() => "User not found");
```

### `Result<T, E>`

Success or typed error. Stops at the first failure. See [`Result<T, E>`](/result).

```ts
import { ok } from "ok-fp";

ok(25)
  .map((age) => age + 1)
  .match(
    (age) => `Age: ${age}`,
    (err) => `Error: ${err}`,
  );
```

### `Validation<T, E>`

Like Result, but accumulates **all** errors. Ideal for forms and config. See [`Validation<T, E>`](/validation).

```ts
import { invalid, map2 } from "ok-fp";

map2(
  invalid("Name required"),
  invalid("Must be 18+"),
  (name, age) => ({ name, age }),
);
```

### `Task<T>`

Lazy async computation with no expected error channel. Nothing runs until you call `.run()`. See [`Task<T>`](/task).

```ts
import { Task } from "ok-fp";

Task.fromCallback<string>((resolve) => setTimeout(() => resolve("Ada"), 100))
  .map((name) => name.toUpperCase())
  .run();
```

### `TaskResult<T, E>`

Lazy async with typed errors. Combines Task and Result. See [`TaskResult<T, E>`](/task-result).

```ts
import { TaskResult } from "ok-fp";

const fetchUser = TaskResult.fromPromise(
  () => fetch("/api/user").then((r) => r.json()),
  (err) => `Failed: ${err}`,
);
```

To learn why this approach helps, see [Benefits of Effect Data Types](/benefits).
