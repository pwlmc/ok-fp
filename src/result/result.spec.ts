import { describe, expect, it, vi } from "vitest";
import { applicativeLawsSpec } from "../testUtils/applicativeLaws.js";
import { functorLawsSpec } from "../testUtils/functorLaws.js";
import { monadLawsSpec } from "../testUtils/monadLaws.js";
import { err, ok } from "./constructors.js";
import type { Result } from "./result.js";

describe("result", () => {
  describe("mapErr", () => {
    it("should transform the error value", () => {
      const result = err<string, number>("error").mapErr((e) => `mapped: ${e}`);
      expect(result.toObject()).toEqual(err("mapped: error").toObject());
    });

    it("should not call the mapper and preserve value", () => {
      const mapper = vi.fn(() => "mapped");
      const result = ok<number, string>(42).mapErr(mapper);
      expect(result.toObject()).toEqual(ok(42).toObject());
      expect(mapper).not.toHaveBeenCalled();
    });
  });

  describe("tapErr", () => {
    it("should run the side effect with the error value and return the same result", () => {
      const sideEffect = vi.fn();
      const result = err<string, number>("error");
      expect(result.tapErr(sideEffect)).toBe(result);
      expect(sideEffect).toHaveBeenCalledExactlyOnceWith("error");
    });

    it("should not run the side effect for value", () => {
      const sideEffect = vi.fn();
      const result = ok<number, string>(42);
      expect(result.tapErr(sideEffect)).toBe(result);
      expect(sideEffect).not.toHaveBeenCalled();
    });
  });

  describe("filterOrElse", () => {
    it("should narrow the value type with a type guard", () => {
      const result: Result<string, string> = ok<string | undefined>("a").filterOrElse(
        (v): v is string => v !== undefined,
        () => "missing",
      );
      expect(result.toObject()).toEqual(ok("a").toObject());
    });

    it("should narrow the value type with an inferred type predicate", () => {
      const result: Result<string, string> = ok<string | undefined>(undefined).filterOrElse(
        (v) => v !== undefined,
        () => "missing",
      );
      expect(result.toObject()).toEqual(err("missing").toObject());
    });

    it("should pass the ok value to onErr", () => {
      const result = ok(2).filterOrElse(
        (n) => n > 3,
        (n) => `${n} is too small`,
      );
      expect(result.toObject()).toEqual(err("2 is too small").toObject());
    });

    it("should widen the error type to include the onErr error", () => {
      const result: Result<number, string> = ok(5).filterOrElse(
        (n) => n > 3,
        () => "too small",
      );
      expect(result.toObject()).toEqual(ok(5).toObject());
    });

    it("should return the same result when predicate returns true", () => {
      const result = ok<number, Error>(2);
      const error = new Error("Value is negative");
      const newResult = result.filterOrElse(
        (x) => x >= 0,
        () => error,
      );

      expect(newResult).toBe(result);
    });

    it("should return error when predicate returns false", () => {
      const result = ok<number, Error>(-2);
      const error = new Error("Value is negative");
      const newResult = result.filterOrElse(
        (x) => x >= 0,
        () => error,
      );

      expect(newResult.toObject()).toEqual(err(error).toObject());
    });

    it("should not call the predicate when value is error", () => {
      const error = new Error("some error");
      const result = err(error);
      const predicate = vi.fn();
      const newResult = result.filterOrElse(predicate, () => error);

      expect(newResult).toBe(result);
      expect(predicate).not.toBeCalled();
    });
  });

  describe("map", () => {
    const mapper = (n: number) => n + 2;

    it("should map ok value", () => {
      const value = ok(2);
      const newValue = value.map(mapper);
      expect(newValue.toObject()).toEqual(ok(4).toObject());
    });

    it("should not change the error value", () => {
      const value = err(new Error("Test error"));
      const newValue = value.map(mapper);
      expect(newValue).toBe(value);
    });

    it("should not call the mapper when value is error", () => {
      const mapper = vi.fn();
      err(new Error("Test error")).map(mapper);
      expect(mapper).not.toHaveBeenCalled();
    });
  });

  describe("orElse", () => {
    it("should return the same result and not call the fallback when value is value", () => {
      const fallback = vi.fn();
      const result = ok(2);
      const newResult = result.orElse(fallback);

      expect(newResult).toBe(result);
      expect(fallback).not.toHaveBeenCalled();
    });

    it("should not call the fallback when value is error", () => {
      const fallback = () => ok(2);
      const result = err<Error, number>(new Error("some error")).orElse(fallback);

      expect(result.toObject()).toEqual(ok(2).toObject());
    });
  });

  describe("ap", () => {
    it("should apply the value to the elevated function", () => {
      const result = ok((num: number) => num * 2).ap(ok(2));
      expect(result.toObject()).toEqual(ok(4).toObject());
    });

    it("should not call the function and return error when argument result is error", () => {
      const fn = vi.fn();
      const error = new Error("some error");
      const result = ok(fn as (num: number) => number).ap(err(error));
      expect(result.toObject()).toEqual(err(error).toObject());
      expect(fn).not.toHaveBeenCalled();
    });

    it("should return error if the result is error", () => {
      const error = new Error("some error");
      const result = err<Error, (num: number) => number>(error).ap(ok(2));
      expect(result.toObject()).toEqual(err(error).toObject());
    });
  });

  describe("swap", () => {
    it("should reverse the order of error and value", () => {
      expect(ok(2).swap().toObject()).toEqual(err(2).toObject());
      expect(err(2).swap().toObject()).toEqual(ok(2).toObject());
    });
  });

  describe("zip", () => {
    it("should return a result of tuple on ok value", () => {
      const result = ok(2).zip(ok("two"));
      expect(result.toObject()).toEqual(ok([2, "two"]).toObject());
    });

    it("should return error on error", () => {
      const error = new Error("test error");
      const result1 = ok(2).zip(err(error));
      const result2 = err(error).zip(ok(2));
      expect(result1.toObject()).toEqual(err(error).toObject());
      expect(result2.toObject()).toEqual(err(error).toObject());
    });

    it("should return the first error", () => {
      const error1 = new Error("first error");
      const error2 = new Error("second error");
      const result = err(error1).zip(err(error2));
      expect(result.toObject()).toEqual(err(error1).toObject());
    });
  });

  describe("flatten", () => {
    it("should remove one level of nesting from result", () => {
      const result = ok(ok(2));
      expect(result.flatten().toObject()).toEqual(ok(2).toObject());
    });

    it("should do nothing when on error", () => {
      const error = new Error("test error");
      const result = err<Error, Result<number, Error>>(error).flatten();
      expect(result.toObject()).toEqual(err(error).toObject());
    });

    it("should return error when the inner result is error", () => {
      const error = new Error("test error");
      const result = ok(err(error)).flatten();
      expect(result.toObject()).toEqual(err(error).toObject());
    });
  });

  describe("flatMap", () => {
    const mapper = (r: number) => ok(r + 2);

    it("should map and flatten the ok value", () => {
      const value = ok(2);
      const newValue = value.flatMap(mapper);
      expect(newValue.toObject()).toEqual(ok(4).toObject());
    });

    it("should not change the error value", () => {
      const value = err(new Error("test error"));
      const newValue = value.flatMap(mapper);
      expect(newValue).toBe(value);
    });
  });

  describe("tap", () => {
    const sideEffect = vi.fn();

    it("should run the side effect and return the same result on ok value", () => {
      const result = ok(2);
      const tapResult = result.tap(sideEffect);
      expect(sideEffect).toBeCalledWith(2);
      expect(tapResult).toBe(result);
    });

    it("should not call the side effect and return the same result on error value", () => {
      const result = err(new Error("test error"));
      const tapResult = result.tap(sideEffect);
      expect(sideEffect).not.toHaveBeenCalled();
      expect(tapResult).toBe(result);
    });
  });

  describe("match", () => {
    it("should return the mapped value", () => {
      const value = ok(1).match(
        (value) => value + 1,
        () => 0,
      );
      expect(value).toBe(2);
    });

    it("should return the mapped error", () => {
      const value = err(new Error("test error")).match(
        (value) => value + 1,
        () => 0,
      );
      expect(value).toBe(0);
    });
  });

  describe("getOrElse", () => {
    const fallback = () => 0;

    it("should return ok value", () => {
      const value = ok(2);
      expect(value.getOrElse(fallback)).toBe(2);
    });

    it("should map the fallback value", () => {
      const value = err<Error, number>(new Error("test error"));
      expect(value.getOrElse(fallback)).toBe(0);
    });
  });

  describe("toObject", () => {
    it("should return ok result with value on value", () => {
      expect(ok(2).toObject()).toEqual({
        ok: true,
        value: 2,
      });
    });

    it("should return not ok result with error on error", () => {
      const error = new Error("test error");
      expect(err(error).toObject()).toEqual({
        ok: false,
        error,
      });
    });
  });

  describe(
    "functor laws",
    functorLawsSpec<Result<number, never>>({
      of: (value) => ok(value),
      map: (m, mapper) => m.map(mapper),
      asTag: (m) => m.toObject(),
    }),
  );

  describe(
    "applicative laws",
    applicativeLawsSpec<Result<unknown, never>>({
      of: (value) => ok(value),
      ap: (result, arg) => (result as Result<(arg: unknown) => unknown, never>).ap(arg),
      asTag: (e) => e.toObject(),
    }),
  );

  describe(
    "monad laws",
    monadLawsSpec<Result<number, never>>({
      of: (value) => ok(value),
      flatMap: (m, mapper) => m.flatMap(mapper),
      asTag: (m) => m.toObject(),
    }),
  );
});
