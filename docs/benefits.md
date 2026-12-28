---
description: >-
  Learn how Effect Data Types in OK-FP keep business logic separate from absence, failure, and async handling, and watch
  a talk about the core concepts.
---

# Benefits of Effect Data Types

All Effect Data Types in OK-FP share a common API for transforming the data they wrap, with operations like `map` and
`tap`. The approach is the same whether the value might be missing, might have failed, or has not arrived yet. This lets
you focus on your core logic: write it as plain functions on `T` and let the Effect Data Type take care of the effect
around it.

Below is an example of using `Option<T>`. Notice that `.map` does not have to handle the `null` case, because
`Option<T>` is an effect that models absence:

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

Using Effect Data Types makes code easier to reason about:

- **Expected errors are part of the type.** `Option<T>` tells you a value may be absent, and `Result<T, E>`,
  `Validation<T, E>`, and `TaskResult<T, E>` tell you exactly which failures to expect. The compiler reminds you to
  handle them. Unexpected errors (bugs) still throw, see [Two Types of Errors](/two-types-of-errors).
- **Business logic is separated from effect handling.** You write plain functions on `T` and pass them to `map`. Absence
  and expected failures are handled separately from your logic, in one place, and exceptions from code you do not
  control are converted at the boundary with `Result.tryCatch` or `TaskResult.fromPromise`.
- **The happy path reads top to bottom.** A pipeline of `map` calls does not need an `if` after every step. The first
  absence or failure short-circuits the rest.
- **One API to learn.** Once you know `map` on `Option`, you know it on `Result`, `Task`, and the others.
- **Types are easy to swap as requirements grow.** Move from `Option` to `Result` when you need to say why a value is
  missing, or from `Result` to `Validation` when you need to report every error from several independent checks. The
  code around it barely changes.
- **Effects are values.** A `Task` is a description you can pass around, store, and combine before anything runs.

## Talk: the core concepts

This is a talk by the library's author at the Riga Frontend Meetup. It explains the core concepts behind the library
and why it is designed the way it is.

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
