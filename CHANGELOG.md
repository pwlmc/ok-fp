# Changelog

All notable changes to this project will be documented in this file.

## [Next]

### Changed

- **Breaking:** `Option.match` takes the some handler first, then the none handler, as `Result`, `TaskResult`, and
  `Validation` do.
- `Result.tap`, `Validation.tap`, and `Validation.tapInvalid` accept a side effect that returns any value, as the
  other effects do.
- **Breaking:** The type parameters of `Validation` change from `<E, T>` to `<T, E>`, so the success type comes
  first, as in `Result` and `TaskResult`. `ValidationValue`, `ValidationObject`, and the type parameters of `valid`,
  `invalid`, `fromResult`, `fromOption`, `sequence`, `traverse`, `map2`, and `map3` follow the same order.
- **Breaking:** `Either<E, T>` is renamed to `Result<T, E>` and `TaskEither<E, T>` to `TaskResult<T, E>`. The success
  type now comes first. Type parameters of `fromNullable`, `tryCatch`, `fromOption`, `sequence`, `traverse`,
  `fromResult`, `allTaskResults`, `map2`, `map3`, `flatMap2`, and `flatMap3` are reordered the same way.
- **Breaking:** `left` and `right` are replaced by `err` and `ok`. `taskLeft` and `taskRight` are replaced by
  `taskErr` and `taskOk`.
- **Breaking:** `mapLeft` and `tapLeft` are renamed to `mapErr` and `tapErr`. `match` now takes the ok handler first,
  then the error handler, on `Result`, `TaskResult`, and `Validation`.
- **Breaking:** `Option.fromEither`, `Validation.fromEither`, and `TaskEither.fromEither` are renamed to `fromResult`.
  `allTaskEithers` is renamed to `allTaskResults`.
- **Breaking:** `Either.toResult()` and `Validation.toResult()` are renamed to `toObject()`.
  Their return types are now `ResultObject` (was `EitherResult`) and `ValidationObject` (was `ValidationResult`). The
  `Left`, `Right`, and `EitherValue` types are renamed to `Err`, `Ok`, and `ResultValue`.

## [0.9.0](https://github.com/pwlmc/okfp/compare/v0.8.0...v0.9.0) - 2026-12-03

### Added

- `Option.filter`, `Either.filterOrElse`, `Validation.filterOrElse`, and `TaskEither.filterOrElse` accept a type guard
  and narrow the contained type.

### Changed

- `filterOrElse` callbacks (`onLeft`, `onInvalid`) receive the rejected value.
- `filterOrElse` widens the error type to `E | F`, where `F` is the type returned by the callback. Previously the
  callback had to return `E`.

## [0.8.0](https://github.com/pwlmc/okfp/compare/v0.7.0...v0.8.0) - 2026-12-03

### Added

- `Either.mapLeft` and `Either.tapLeft`, matching the existing `TaskEither` methods.
- `TaskEither.filterOrElse`, matching `Either.filterOrElse`.

### Changed

- `orElse` is listed under Transform in the `TaskEither` docs, as in the `Option` and `Either` docs.
- `orElse` examples in the `TaskEither` docs and JSDoc specify the success type so that they typecheck.

## [0.7.0](https://github.com/pwlmc/okfp/compare/v0.6.0...v0.7.0) - 2026-12-03

### Added

- `Task.fromCallback` for creating a lazy, infallible `Task` from a callback-style function.
- `TaskEither.fromPromise` for wrapping a lazy Promise-returning thunk, with an optional error mapper.

### Changed

- `Task` is documented as a computation that cannot fail. Docs no longer compare it to Promises.

### Removed

- `Task.fromPromise`. Use `TaskEither.fromPromise` for Promises that may reject, or `Task.fromCallback`.
- `TaskEither.tryCatch`. Use `TaskEither.fromPromise`.

### Fixed

- `TaskEither.fromPromise` turns a synchronous throw in the thunk into a `Left` instead of throwing from `.run()`.

## [0.6.0](https://github.com/pwlmc/okfp/compare/v0.5.0...v0.6.0) - 2026-11-24

### Added

- `Option.traverse`, `Either.traverse`, and `Validation.traverse` for mapping and collecting arrays while preserving
  each effect's short-circuiting or error-accumulation semantics.

## [0.5.0](https://github.com/pwlmc/okfp/compare/v0.4.0...v0.5.0) - 2026-11-24

### Changed

- `Either.tryCatch` and `TaskEither.tryCatch` now accept the error mapper as an optional second argument. It was
  previously required. When omitted, the thrown or rejected value is preserved as `unknown`.

## [0.4.0](https://github.com/pwlmc/okfp/compare/v0.3.0...v0.4.0) - 2026-11-21

### Added

- Shared `flatMap2` and `flatMap3` helpers for combining and flattening `Option`, `Either`, `Task`, and `TaskEither`.

## [0.3.0](https://github.com/pwlmc/okfp/compare/v0.2.2...v0.3.0) - 2026-11-20

### Added

- Companion APIs for each effect type: `Option`, `Either`, `Validation`, `Task`, and `TaskEither`.
- Shared `map2` and `map3` helpers for combining values across all effect types.
- Architecture decision records in the `decisions/` directory.

### Changed

- **BREAKING** All package APIs are now exported from `ok-fp`. The `ok-fp/option`, `ok-fp/either`,
  `ok-fp/validation`, `ok-fp/task`, and `ok-fp/taskEither` entry points have been removed.
- **BREAKING** `taskEither` has been renamed to `taskRight`.
- **BREAKING** Task collection helpers have been renamed: `all` is now `allTasks` for `Task` and
  `allTaskEithers` for `TaskEither`.
- **BREAKING** Effect-specific `map2`, `map3`, and `sequence` exports have been removed. Import `map2` and `map3`
  from `ok-fp`, and use `Option.sequence`, `Either.sequence`, or `Validation.sequence`.
- **BREAKING** The minimum supported Node.js version is now 22.
- Documentation now uses the unified package entry point and companion APIs.

## [0.2.2](https://github.com/pwlmc/okfp/compare/v0.2.1...v0.2.2) - 2026-02-26

### Added

- `TaskEither<E, T>` - a lazy async computation that wraps `() => Promise<Either<E, T>>`, with `map`, `mapLeft`, `flatMap`, `flatten`, `ap`, `zip`, `tap`, `tapLeft`, `match`, `getOrElse`, `orElse`, and `run`
- Full `TaskEither` documentation
- `TaskEither` section added to the Getting Started page

## [0.2.1](https://github.com/pwlmc/okfp/compare/v0.2.0...v0.2.1) - 2026-02-25

### Added

- `Task<T>` - a lazy async computation that wraps `() => Promise<T>`, with `map`, `flatMap`, `flatten`, `ap`, `zip`, `tap`, and `run`
- Full `Task` documentation

## [0.2.0](https://github.com/pwlmc/okfp/compare/v0.0.1...v0.2.0) - 2026-02-23

### Added

- `Validation<E, T>` applicative - accumulates errors across independent validations instead of short-circuiting on the first failure (unlike `Either`)
- Full `Validation` documentation with API reference and an "Either vs Validation" decision guide
- `Validation` section added to the Getting Started page

### Changed

- **BREAKING** `EitherV<E, T>` renamed to `EitherValue<E, T>`.
- **BREAKING** `OptionV<T>` renamed to `OptionValue<T>`.

## [0.0.1](https://github.com/pwlmc/okfp/compare/v0.0.0...v0.0.1) - 2026-02-21

### Added

- Initial release of `ok-fp`.
- `Option` type with `some`, `none`, `map`, `flatMap`, and related utilities.
- `Either` type with `right`, `left`, `map`, `flatMap`, and related utilities.
