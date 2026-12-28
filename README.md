# OK-FP

![npm (scoped)](https://img.shields.io/npm/v/ok-fp?color=orange&label=npm) ![license](https://img.shields.io/badge/license-MIT-blue)

> Functional Programming Jetpack for TypeScript

OK-FP is a small, focused functional programming toolkit for TypeScript.

It provides a minimal set of **Effect Data Types**:

- [`Option<T>`](https://pwlmc.github.io/ok-fp/option) for optional values.
- [`Result<T, E>`](https://pwlmc.github.io/ok-fp/result) for computations that fail with a typed error.
- [`Validation<T, E>`](https://pwlmc.github.io/ok-fp/validation) for computations that accumulate all errors. They do not
  stop at the first one.
- [`Task<T>`](https://pwlmc.github.io/ok-fp/task) for lazy async computations with no expected failures.
- [`TaskResult<T, E>`](https://pwlmc.github.io/ok-fp/task-result) for lazy async computations that can fail with a typed
  error.

## Installation

Install with your package manager of choice:

```bash
npm install ok-fp
# or
# pnpm add ok-fp
# yarn add ok-fp
```

### Basic example

This example shows a small pipeline using `Option`.

```ts
import { type Option, some, none } from "ok-fp";

const parseNumber = (input: string): Option<number> => {
  const n = Number(input);
  return Number.isFinite(n) ? some(n) : none();
};

const nonZero = (n: number): Option<number> => (n !== 0 ? some(n) : none());

const positive = (n: number): Option<number> => (n > 0 ? some(n) : none());

const compute = (input: string): Option<number> =>
  parseNumber(input)
    .flatMap(nonZero) // must not be 0
    .flatMap(positive) // must be > 0
    .map((n) => 1 / n) // reciprocal (no need for flatMap)
    .map((n) => n * 100); // scale

// Usage (returns Option instances)
compute("4"); // returns some(25)
compute("0"); // returns none() (fails nonZero)
compute("-3"); // returns none() (fails positive)
compute("abc"); // returns none() (fails parsing)
```

## Documentation

Full documentation and API reference are available in the docs site or the `docs/` folder.

[API docs](https://pwlmc.github.io/ok-fp/)

## License

The MIT License covers this project. See the [LICENSE](./LICENSE) file for details.
