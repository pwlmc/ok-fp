# Changelog

All notable changes to this project will be documented in this file.

## [Next]

TBA

## [0.10.0](https://github.com/pwlmc/okfp/compare/v0.9.0...v0.10.0) - 2026-12-28

### Added

- A "Benefits" docs page. It holds the benefits of Effect Data Types and the talk about the core concepts. Before, they
  were part of the Overview page.

### Changed

- **Breaking:** `Either<E, T>` is now `Result<T, E>`. `TaskEither<E, T>` is now `TaskResult<T, E>`. The success type
  comes first.
- **Breaking:** `Validation<E, T>` is now `Validation<T, E>`. `ValidationValue` and `ValidationObject` use the same
  order.
- **Breaking:** The type parameters of these functions now put the success type first: `valid`, `invalid`,
  `fromNullable`, `tryCatch`, `fromOption`, `fromResult`, `sequence`, `traverse`, `allTaskResults`, `map2`, `map3`,
  `flatMap2`, and `flatMap3`.
- **Breaking:** `err` and `ok` replace `left` and `right`. `taskErr` and `taskOk` replace `taskLeft` and `taskRight`.
- **Breaking:** `mapErr` and `tapErr` replace `mapLeft` and `tapLeft`.
- **Breaking:** `match` takes the success handler first, then the failure handler. This applies to `Option`, `Result`,
  `TaskResult`, and `Validation`.
- **Breaking:** `fromResult` replaces `fromEither` in `Option`, `Validation`, and `TaskResult`. `allTaskResults`
  replaces `allTaskEithers`.
- **Breaking:** `toObject()` replaces `toResult()` in `Result` and `Validation`. The return types are `ResultObject`
  (was `EitherResult`) and `ValidationObject` (was `ValidationResult`).
- **Breaking:** `Err`, `Ok`, and `ResultValue` replace the `Left`, `Right`, and `EitherValue` types.
- `Result.tap`, `Validation.tap`, and `Validation.tapInvalid` accept a side effect that returns any value. The other
  effects already did this.
- The docs and the README use Simplified Technical English (ASD-STE100). The "Two Types of Errors" page is shorter.

## [0.9.0](https://github.com/pwlmc/okfp/compare/v0.8.0...v0.9.0) - 2026-12-03

### Added

- `Option.filter`, `Either.filterOrElse`, `Validation.filterOrElse`, and `TaskEither.filterOrElse` accept a type guard.
  They narrow the contained type.

### Changed

- `filterOrElse` callbacks (`onLeft`, `onInvalid`) receive the rejected value.
- `filterOrElse` widens the error type to `E | F`, where `F` is the type that the callback returns. Before, the
  callback had to return `E`.

## [0.8.0](https://github.com/pwlmc/okfp/compare/v0.7.0...v0.8.0) - 2026-12-03

### Added

- `Either.mapLeft` and `Either.tapLeft`, matching the existing `TaskEither` methods.
- `TaskEither.filterOrElse`, matching `Either.filterOrElse`.

### Changed

- The `TaskEither` docs list `orElse` under Transform, as the `Option` and `Either` docs do.
- The `orElse` examples in the `TaskEither` docs and JSDoc give the success type. Now they typecheck.

## [0.7.0](https://github.com/pwlmc/okfp/compare/v0.6.0...v0.7.0) - 2026-12-03

### Added

- `Task.fromCallback` creates a lazy, infallible `Task` from a callback-style function.
- `TaskEither.fromPromise` wraps a lazy thunk that returns a Promise. It takes an optional error mapper.

### Changed

- The docs describe `Task` as a computation that cannot fail. They no longer compare it to Promises.

### Removed

- `Task.fromPromise`. Use `TaskEither.fromPromise` for Promises that may reject, or `Task.fromCallback`.
- `TaskEither.tryCatch`. Use `TaskEither.fromPromise`.

### Fixed

- `TaskEither.fromPromise` turns a synchronous throw in the thunk into a `Left`. Before, `.run()` threw.

## [0.6.0](https://github.com/pwlmc/okfp/compare/v0.5.0...v0.6.0) - 2026-11-24

### Added

- `Option.traverse`, `Either.traverse`, and `Validation.traverse` map and collect arrays. Each keeps the behavior of
  its effect: short-circuit or error accumulation.

## [0.5.0](https://github.com/pwlmc/okfp/compare/v0.4.0...v0.5.0) - 2026-11-24

### Changed

- The error mapper of `Either.tryCatch` and `TaskEither.tryCatch` is now an optional second
  argument. Before, you had to give it. If you omit it, the thrown or rejected value stays `unknown`.

## [0.4.0](https://github.com/pwlmc/okfp/compare/v0.3.0...v0.4.0) - 2026-11-21

### Added

- Shared `flatMap2` and `flatMap3` helpers combine and flatten `Option`, `Either`, `Task`, and `TaskEither`.

## [0.3.0](https://github.com/pwlmc/okfp/compare/v0.2.2...v0.3.0) - 2026-11-20

### Added

- Companion APIs for each effect type: `Option`, `Either`, `Validation`, `Task`, and `TaskEither`.
- Shared `map2` and `map3` helpers combine values across all effect types.
- Architecture decision records in the `decisions/` directory.

### Changed

- **BREAKING** `ok-fp` now exports all package APIs. The `ok-fp/option`, `ok-fp/either`, `ok-fp/validation`,
  `ok-fp/task`, and `ok-fp/taskEither` entry points no longer exist.
- **BREAKING** `taskRight` replaces `taskEither`.
- **BREAKING** New names for the Task collection helpers: `allTasks` for `Task` and `allTaskEithers` for
  `TaskEither`. Both replace `all`.
- **BREAKING** The effect-specific `map2`, `map3`, and `sequence` exports no longer exist. Import `map2` and `map3`
  from `ok-fp`. Use `Option.sequence`, `Either.sequence`, or `Validation.sequence`.
- **BREAKING** The minimum Node.js version is now 22.
- The documentation uses the single package entry point and the companion APIs.

## [0.2.2](https://github.com/pwlmc/okfp/compare/v0.2.1...v0.2.2) - 2026-02-26

### Added

- `TaskEither<E, T>`, a lazy async computation that wraps `() => Promise<Either<E, T>>`. It has `map`, `mapLeft`,
  `flatMap`, `flatten`, `ap`, `zip`, `tap`, `tapLeft`, `match`, `getOrElse`, `orElse`, and `run`.
- Full `TaskEither` documentation.
- A `TaskEither` section in the Getting Started page.

## [0.2.1](https://github.com/pwlmc/okfp/compare/v0.2.0...v0.2.1) - 2026-02-25

### Added

- `Task<T>`, a lazy async computation that wraps `() => Promise<T>`. It has `map`, `flatMap`, `flatten`, `ap`, `zip`,
  `tap`, and `run`.
- Full `Task` documentation.

## [0.2.0](https://github.com/pwlmc/okfp/compare/v0.0.1...v0.2.0) - 2026-02-23

### Added

- `Validation<E, T>` applicative. It accumulates errors across independent validations. `Either` stops at the first
  failure, but `Validation` does not.
- Full `Validation` documentation with an API reference and an "Either vs Validation" decision guide.
- A `Validation` section in the Getting Started page.

### Changed

- **BREAKING** `EitherValue<E, T>` replaces `EitherV<E, T>`.
- **BREAKING** `OptionValue<T>` replaces `OptionV<T>`.

## [0.0.1](https://github.com/pwlmc/okfp/compare/v0.0.0...v0.0.1) - 2026-02-21

### Added

- Initial release of `ok-fp`.
- `Option` type with `some`, `none`, `map`, `flatMap`, and related utilities.
- `Either` type with `right`, `left`, `map`, `flatMap`, and related utilities.
