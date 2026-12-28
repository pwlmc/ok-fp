---
description: >-
  Learn how Effect Data Types in OK-FP keep business logic separate from absence, failure, and async handling, and watch
  a talk about the core concepts.
---

# Benefits of Effect Data Types

All Effect Data Types in OK-FP share one API for transforming the data they wrap, with methods like `map` and `tap`.
The API is the same whether the value is missing, failed, or not yet available. You write plain functions on `T`. The
Effect Data Type handles the effect around them.

In this `Option<T>` example, `.map` does not handle `null`. `Option<T>` models absence for you:

```ts
import { Option } from "ok-fp";

// Randomly returns "Foo" or null
function randomNullName(): string | null {
  return Math.round(Math.random()) === 0 ? null : "Foo";
}

const greeting = Option.fromNullable(randomNullName()) // produces Option<string>
  .map((name) => `Hello, ${name}`) // runs only if there is a value
  .map((text) => `${text}!`) // further processing
  .getOrElse(() => "User not found"); // handles the absent case once

console.log(greeting); // "Hello, Foo!" or "User not found"
```

Effect Data Types make code easier to reason about:

- **Expected errors are in the type.** `Option<T>` tells you a value may be absent. `Result<T, E>`, `Validation<T, E>`,
  and `TaskResult<T, E>` tell you which failures to expect. The compiler makes you handle them. Bugs still throw. See
  [Two Types of Errors](/two-types-of-errors).
- **Business logic stays separate from effect handling.** You pass plain functions to `map` and handle absence and
  failure in one place. Convert exceptions from code you do not control with `Result.tryCatch` or
  `TaskResult.fromPromise`.
- **The happy path reads top to bottom.** A pipeline of `map` calls needs no `if` after each step. The first absence or
  failure skips the remaining steps.
- **One API to learn.** `map` works the same on `Option`, `Result`, `Task`, and the other types.
- **Types are easy to swap.** Move from `Option` to `Result` to say why a value is missing. Move from `Result` to
  `Validation` to report every error from several independent checks. The code around it barely changes.
- **Effects are values.** You can pass a `Task` around, store it, and combine it before it runs.

## Talk: the core concepts

The library's author gave this talk at the Riga Frontend Meetup. It explains the core concepts and the reasons for the
design.

<div class="video-wrapper">
  <iframe
    src="https://www.youtube.com/embed/-aNP5pisXWY?start=91"
    title="Introduction to OK-FP (Riga Frontend Meetup)"
    frameborder="0"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    allowfullscreen
    class="video-iframe"
  ></iframe>
  <p class="video-caption">Introduction to OK-FP (Riga Frontend Meetup)</p>
</div>



<style scoped>
.video-wrapper {
  margin: 1.5rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
.video-iframe {
  width: 100%;
  max-width: 560px;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
}
.video-caption {
  font-size: 0.95rem;
  color: var(--vp-c-text-2);
  margin: 0;
  font-weight: 500;
}
</style>
