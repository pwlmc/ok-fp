---
description: Learn how to use Result in TypeScript for type-safe error handling with explicit success and failure values.
---

# `Result<T, E>`

`Result<T, E>` represents a computation that can succeed with a value (`Ok`) or fail with a typed error (`Err`).

- **`Ok<T, E>`** - success, carries a value of type `T`
- **`Err<T, E>`** - failure, carries an error of type `E`

## Why Result?

Throwing exceptions is the most common way to handle errors in JavaScript, but it has serious downsides: exceptions are invisible in type signatures, easy to forget to catch, and break the normal control flow.

`Result` makes errors **explicit and typed**. The caller always knows that a function can fail - and _how_ it can fail - because the error type is right there in the signature.

```ts
import { type Result, ok, err } from "ok-fp";

// Without Result: throws, caller has no idea what can go wrong
function unsafeParse(input: string): number {
  /* ... */
}
const n = unsafeParse("abc"); // 💥 runtime exception, nothing in the type warned you

// With Result: error type is explicit, you must handle it
function safeParse(input: string): Result<number, string> {
  /* ... */
}
safeParse("abc").match(
  (n) => console.log(`Got number: ${n}`),
  (err) => console.error(`Parse failed: ${err}`),
);
```

## Basic Usage

### Creating an Result

```ts
import { Result, ok, err } from "ok-fp";

const success = ok(42); // ok(42)
const failure = err("something wrong"); // err("something wrong")
const fromNull = Result.fromNullable(null, () => "was null"); // err("was null")
const safe = Result.tryCatch(
  () => JSON.parse('{"a":1}'),
  (err) => "parse failed",
); // ok({ a: 1 })
```

### Transforming and Chaining

```ts
import { type Result, ok, err } from "ok-fp";

const parseNumber = (input: string): Result<number, string> => {
  const n = Number(input);
  return Number.isFinite(n) ? ok(n) : err("Not a number");
};

const positive = (n: number): Result<number, string> =>
  n > 0 ? ok(n) : err("Must be positive");

const compute = (input: string): Result<number, string> =>
  parseNumber(input)
    .flatMap(positive)
    .map((n) => n * 100);

compute("4"); // ok(400)
compute("0"); // err("Must be positive")
compute("abc"); // err("Not a number")
```

### Extracting the Value

```ts
import { type Result, ok, err } from "ok-fp";

const x: Result<number, string> = ok(42);
x.getOrElse(() => 0); // 42

const y: Result<number, string> = err("error");
y.getOrElse(() => 0); // 0

// Pattern matching
const result = x.match(
  (val) => `Value: ${val}`, // ok case
  (err) => `Error: ${err}`, // err case
);
// result = "Value: 42"
```

## API Reference

### Construct

#### ok

```ts
ok<T, E = never>(value: T): Result<T, E>
```

Create an Result containing a success value.

```ts
import { ok } from "ok-fp";

ok(42); // ok(42)
ok("hello"); // ok("hello")
```

---

#### err

```ts
err<E, T = never>(error: E): Result<T, E>
```

Create an Result containing an error value.

```ts
import { err } from "ok-fp";

err("something went wrong"); // err("something went wrong")
err(404); // err(404)
```

---

#### Result.fromNullable

```ts
Result.fromNullable<T, E>(value: T | null | undefined, onNullish: () => E): Result<T, E>
```

Convert a nullable value to Result. Returns `Ok` if the value is present, `Err` with the provided error otherwise.

```ts
import { Result } from "ok-fp";

Result.fromNullable("hello", () => "empty"); // ok("hello")
Result.fromNullable(null, () => "empty"); // err("empty")
Result.fromNullable(undefined, () => "empty"); // err("empty")
```

---

#### Result.tryCatch

```ts
Result.tryCatch<T>(fn: () => T): Result<T, unknown>
Result.tryCatch<T, E>(fn: () => T, onThrow: (err: unknown) => E): Result<T, E>
```

Safely execute a function that might throw. When `onThrow` is omitted, the thrown value is preserved as `unknown`.
Provide `onThrow` to map it to a specific error type.

```ts
import { Result } from "ok-fp";

Result.tryCatch(() => JSON.parse("invalid"));
// err(unknown)

Result.tryCatch(
  () => JSON.parse("invalid"),
  (err) => "parse failed",
);
// err("parse failed")
```

---

#### Result.fromOption

```ts
Result.fromOption<T, E>(opt: Option<T>, onNone: () => E): Result<T, E>
```

Convert an Option to Result. Some becomes Ok, None becomes Err with the provided error.

```ts
import { Result, none, some } from "ok-fp";

Result.fromOption(some(42), () => "empty"); // ok(42)
Result.fromOption(none(), () => "empty"); // err("empty")
```

---

### Transform

#### map

```ts
map<U>(f: (value: T) => U): Result<U, E>
```

Transform the Ok value. Err is passed through unchanged.

```ts
import { err, ok } from "ok-fp";

ok(5).map((n) => n * 2); // ok(10)
err("error").map((n) => n * 2); // err("error")
```

---

#### mapErr

```ts
mapErr<F>(mapper: (error: E) => F): Result<T, F>
```

Transform the Err value using a mapping function. If the Result is Ok, the mapper is not called.

```ts
import { err, ok } from "ok-fp";

err("error").mapErr((e) => `mapped: ${e}`); // err("mapped: error")
ok(42).mapErr((e) => `mapped: ${e}`); // ok(42)
```

---

#### filterOrElse

```ts
filterOrElse<F>(predicate: (value: T) => boolean, onErr: (value: T) => F): Result<T, E | F>
filterOrElse<U extends T, F>(predicate: (value: T) => value is U, onErr: (value: T) => F): Result<U, E | F>
```

Keep the Ok value only if the predicate holds. Returns Err with the provided error otherwise. `onErr` receives the
rejected value. When the predicate is a type guard, the Ok type is narrowed.

```ts
import { err, ok } from "ok-fp";

ok(5).filterOrElse(
  (n) => n > 3,
  () => "too small",
); // ok(5)

ok(2).filterOrElse(
  (n) => n > 3,
  () => "too small",
); // err("too small")

err("error").filterOrElse(
  (n) => n > 3,
  () => "too small",
); // err("error")

// Narrowing a nullable value
ok<string | undefined>(undefined).filterOrElse(
  (v): v is string => v !== undefined,
  () => "missing",
); // err("missing"), typed Result<string, string>
```

---

#### swap

```ts
swap(): Result<E, T>
```

Swap the Err and Ok sides of the Result.

```ts
import { err, ok } from "ok-fp";

ok(42).swap(); // err(42)
err("error").swap(); // ok("error")
```

---

#### flatMap

```ts
flatMap<EE, U>(f: (value: T) => Result<U, EE>): Result<U, E | EE>
```

Chain Result-returning operations. Short-circuits to Err if this Result is Err.

```ts
import { err, ok } from "ok-fp";

const safeDivide = (x: number, y: number) =>
  y === 0 ? err("Division by zero") : ok(x / y);

ok(10).flatMap((x) => safeDivide(x, 2)); // ok(5)
ok(10).flatMap((x) => safeDivide(x, 0)); // err("Division by zero")
err("error").flatMap((x) => safeDivide(x, 2)); // err("error")
```

---

#### flatten

```ts
flatten(): Result<U, E | EE>  // where this is Result<Result<U, EE>, E>
```

Remove one level of nesting from a nested Result.

```ts
import { err, ok } from "ok-fp";

ok(ok(42)).flatten(); // ok(42)
ok(err("inner error")).flatten(); // err("inner error")
err("outer error").flatten(); // err("outer error")
```

---

#### orElse

```ts
orElse<EE>(fallback: (error: E) => Result<T, EE>): Result<T, E | EE>
```

Return this Result if Ok, otherwise recover from the error with a fallback.

```ts
import { err, ok } from "ok-fp";

ok(42).orElse((err) => ok(0)); // ok(42)
err("error").orElse((err) => ok(0)); // ok(0)
err("error").orElse((err) => err("still bad")); // err("still bad")
```

---

### Combine

#### zip

```ts
zip<EE, A>(resultA: Result<A, EE>): Result<readonly [T, A], E | EE>
```

Combine two Results into a tuple. Returns the first Err if either is Err.

```ts
import { err, ok } from "ok-fp";

ok("Alice").zip(ok(30)); // ok(["Alice", 30])
ok("Alice").zip(err("No age")); // err("No age")
err("No name").zip(ok(30)); // err("No name")
```

---

#### ap

```ts
ap<EE, A, U>(this: Result<(a: A) => U, E>, arg: Result<A, EE>): Result<U, E | EE>
```

Apply a function wrapped in an Result to a value wrapped in an Result.

```ts
import { err, ok } from "ok-fp";

const add = (x: number) => (y: number) => x + y;
ok(add(5)).ap(ok(3)); // ok(8)
ok(add(5)).ap(err("err")); // err("err")
err("err").ap(ok(3)); // err("err")
```

---

#### tap

```ts
tap(sideEffect: (value: T) => unknown): Result<T, E>
```

Run a side effect if Ok. Returns the original Result unchanged.

```ts
import { err, ok } from "ok-fp";

ok(42).tap((v) => console.log("value:", v)); // ok(42), logs "value: 42"
err("error").tap((v) => console.log("value:", v)); // err("error"), no log
```

---

#### tapErr

```ts
tapErr(sideEffect: (error: E) => unknown): Result<T, E>
```

Run a side effect if Err. Returns the original Result unchanged.

```ts
import { err, ok } from "ok-fp";

err("error").tapErr((e) => console.log("error:", e)); // err("error"), logs "error: error"
ok(42).tapErr((e) => console.log("error:", e)); // ok(42), no log
```

---

### Inspect

#### match

```ts
match<U>(onOk: (value: T) => U, onErr: (error: E) => U): U
```

Pattern match on the Result.

```ts
import { err, ok } from "ok-fp";

ok(42).match(
  (val) => `Value: ${val}`,
  (err) => `Error: ${err}`,
); // "Value: 42"

err("oops").match(
  (val) => `Value: ${val}`,
  (err) => `Error: ${err}`,
); // "Error: oops"
```

---

#### getOrElse

```ts
getOrElse(fallback: (error: E) => T): T
```

Extract the Ok value, or return a fallback computed from the Err.

```ts
import { err, ok } from "ok-fp";

ok(42).getOrElse(() => 0); // 42
err("error").getOrElse(() => 0); // 0
```

---

#### toObject

```ts
toObject(): ResultObject<T, E>
```

Convert Result to a plain object: `{ ok: true, value: T }` or `{ ok: false, error: E }`.

```ts
import { err, ok } from "ok-fp";

ok(42).toObject(); // { ok: true, value: 42 }
err("error").toObject(); // { ok: false, error: "error" }
```

---
### Helpers

#### map2

```ts
map2<A, EA, B, EB, C>(resultA: Result<A, EA>, resultB: Result<B, EB>, f: (a: A, b: B) => C): Result<C, EA | EB>
```

Combine two Results with a function. Returns the first Err if either is Err.

```ts
import { map2, err, ok } from "ok-fp";

map2(ok("John"), ok("Doe"), (f, l) => `${f} ${l}`); // ok("John Doe")
map2(ok("John"), err("missing"), (f, l) => `${f} ${l}`); // err("missing")
```

---

#### map3

```ts
map3<A, EA, B, EB, C, EC, D>(resultA: Result<A, EA>, resultB: Result<B, EB>, resultC: Result<C, EC>, f: (a: A, b: B, c: C) => D): Result<D, EA | EB | EC>
```

Combine three Results with a function. Returns the first Err if any is Err.

```ts
import { map3, ok } from "ok-fp";

map3(ok(1), ok(2), ok(3), (a, b, c) => a + b + c); // ok(6)
```

---

#### flatMap2

```ts
flatMap2<A, EA, B, EB, C, EC>(
  resultA: Result<A, EA>,
  resultB: Result<B, EB>,
  f: (a: A, b: B) => Result<C, EC>,
): Result<C, EA | EB | EC>
```

Combine two Results with a function that returns an Result, then flatten the result. Returns the first Err from the
inputs or the returned Result.

```ts
import { flatMap2, err, ok } from "ok-fp";

flatMap2(ok(2), ok(3), (a, b) => (a + b > 0 ? ok(a + b) : err("not positive"))); // ok(5)
```

---

#### flatMap3

```ts
flatMap3<A, EA, B, EB, C, EC, D, ED>(
  resultA: Result<A, EA>,
  resultB: Result<B, EB>,
  resultC: Result<C, EC>,
  f: (a: A, b: B, c: C) => Result<D, ED>,
): Result<D, EA | EB | EC | ED>
```

Combine three Results with a function that returns an Result, then flatten the result. Returns the first Err from the
inputs or the returned Result.

```ts
import { flatMap3, ok } from "ok-fp";

flatMap3(ok(1), ok(2), ok(3), (a, b, c) => ok(a + b + c)); // ok(6)
```

---

#### Result.sequence

```ts
Result.sequence<T, E>(results: Result<T, E>[]): Result<T[], E>
```

Convert an array of Results to an Result of array. Returns the first Err if any element is Err.

```ts
import { Result, err, ok } from "ok-fp";

Result.sequence([ok(1), ok(2), ok(3)]); // ok([1, 2, 3])
Result.sequence([ok(1), err("error")]); // err("error")
```

---

#### Result.traverse

```ts
Result.traverse<A, B, E>(
  values: readonly A[],
  mapper: (value: A) => Result<B, E>,
): Result<B[], E>
```

Conceptually, this combines `map` and `sequence`: `Result.sequence(values.map(mapper))`. It traverses directly to
avoid an intermediate array and stops invoking `mapper` after the first Err.

```ts
import { Result, err, ok } from "ok-fp";

Result.traverse([1, 2, 3], (value) =>
  value > 0 ? ok(value * 2) : err("not positive"),
); // ok([2, 4, 6])
```
