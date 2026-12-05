---
description: Learn the difference between failures and defects, and how Either, Validation, TaskEither, and Task in OK-FP treat each.
---

# Two Types of Errors

Programs go wrong in two fundamentally different ways. Telling them apart is the key to using the error channel of
`Either`, `Validation`, and `TaskEither` correctly.

- **Failures** are expected errors. They are part of the normal behavior of the program: a user typed an invalid
  email, a resource was not found, a network request timed out. They have a dedicated place in the types, the error
  channel, so the compiler tracks them and forces you to handle them.
- **Defects** are unexpected errors. They are bugs: a typo that dereferences `undefined`, a violated invariant, a
  `switch` that reached a case that "cannot happen". You cannot model them, because you did not expect them. In a
  perfect program they do not exist.

This distinction is not specific to OK-FP. It is well established in functional programming and in other languages
and libraries:

- Effect calls them [expected and unexpected errors](https://effect.website/docs/error-management/two-error-types).
  Expected errors, also called failures, typed errors or recoverable errors, "are tracked at the type level". Unexpected
  errors, also called defects, "resemble unchecked exceptions" and are not tracked in the types.
- Rust separates `Result` (recoverable) from `panic!` (unrecoverable). Java separates checked exceptions from
  unchecked ones.
- neverthrow recommends [wrapping third party code to localize exceptions](https://github.com/supermacro/neverthrow/wiki/Error-Handling-Best-Practices)
  so that exceptions are converted into typed errors at the edge of your code.

## How it maps to OK-FP

The error channel is for failures only.

| Type               | Failure channel                 | Defects        |
| ------------------ | ------------------------------- | -------------- |
| `Option<T>`        | none (absence is a valid value) | throw          |
| `Either<E, T>`     | `Left<E>`                       | throw          |
| `Validation<E, T>` | `Invalid<E[]>` (accumulated)    | throw          |
| `Task<T>`          | none, a `Task` has no failures  | reject `run()` |
| `TaskEither<E, T>` | `Left<E>`                       | reject `run()` |

A failure is a **value**. It flows through the pipeline as `Left` (or `Invalid`) and is handled with `match`,
`orElse`, `mapLeft`, and friends. A defect is an **exception**. It is not caught by the library, so it propagates up
the call stack (or rejects the promise returned by `run()`) until something outside your pipeline handles it.

```ts
import { left, right } from "ok-fp";

// A failure: modelled, typed, and handled with the error channel.
const recovered = left<string, string>("invalid email").orElse(() => right("anonymous@example.com")); // right(...)

// A defect: nothing in the types predicts it, and the library does not intercept it.
right(5).map(() => {
  throw new Error("bug"); // throws from `map` itself
});
```

## Summary

- Failures are values. Model them in the error channel (`Left`, `Invalid`) and handle them in the pipeline.
- Defects are exceptions. They are not modelled, not caught by the library, and handled once at the edge of the program.
- The functions you pass to `map`, `flatMap`, and the rest of the API must not throw.
