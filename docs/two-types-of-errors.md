---
description: Learn the difference between failures and defects, and how Result, Validation, TaskResult, and Task in OK-FP treat each.
---

# Two Types of Errors

Programs go wrong in two different ways. Tell them apart to use the error channel of `Result`, `Validation`, and
`TaskResult` correctly.

- **Failures** are expected errors. They are part of normal behavior: an invalid email, a missing resource, a network
  timeout. They have a place in the types, the error channel. The compiler tracks them and forces you to handle them.
- **Defects** are unexpected errors. They are bugs: a typo that dereferences `undefined`, a violated invariant, a
  `switch` case that "cannot happen". You cannot model them, because you did not expect them.

Other tools make the same distinction:

- Effect calls them [expected and unexpected errors](https://effect.website/docs/error-management/two-error-types).
  It tracks expected errors in the types. Unexpected errors "resemble unchecked exceptions".
- Rust separates `Result` (recoverable) from `panic!` (unrecoverable). Java separates checked exceptions from unchecked
  ones.
- neverthrow recommends [wrapping third party code to localize exceptions](https://github.com/supermacro/neverthrow/wiki/Error-Handling-Best-Practices).
  You convert exceptions into typed errors at the edge of your code.

## How it maps to OK-FP

The error channel is for failures only.

| Type               | Failure channel                 | Defects        |
| ------------------ | ------------------------------- | -------------- |
| `Option<T>`        | none (absence is a valid value) | throw          |
| `Result<T, E>`     | `Err<E>`                        | throw          |
| `Validation<T, E>` | `Invalid<E[]>` (accumulated)    | throw          |
| `Task<T>`          | none, a `Task` has no failures  | reject `run()` |
| `TaskResult<T, E>` | `Err<E>`                        | reject `run()` |

A failure is a **value**. It flows through the pipeline as `Err` (or `Invalid`). You handle it with `match`, `orElse`,
`mapErr`, and similar methods. A defect is an **exception**. The library does not catch it. It propagates up the call
stack (or rejects the promise that `run()` returns) until code outside your pipeline handles it.

```ts
import { err, ok } from "ok-fp";

// A failure: modelled, typed, and handled with the error channel.
const recovered = err<string, string>("invalid email").orElse(() => ok("anonymous@example.com")); // ok(...)

// A defect: nothing in the types predicts it, and the library does not intercept it.
ok(5).map(() => {
  throw new Error("bug"); // throws from `map` itself
});
```

## Summary

- Model failures as values in the error channel (`Err`, `Invalid`). Handle them in the pipeline.
- Defects are exceptions. Do not model them. The library does not catch them. Handle them once, at the edge of the
  program.
- The functions you pass to `map`, `flatMap`, and the rest of the API must not throw.
