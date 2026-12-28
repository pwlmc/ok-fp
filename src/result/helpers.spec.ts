import { describe, expect, it, vi } from "vitest";
import { err, ok } from "./constructors.js";
import { sequence, traverse } from "./helpers.js";

describe("result helpers", () => {
  describe("sequence", () => {
    it("should return a value with the array of values when no error", () => {
      const res = sequence([ok(1), ok(2), ok(3)]);
      expect(res.toObject()).toEqual(ok([1, 2, 3]).toObject());
    });

    it("should return error if one array item is error", () => {
      const error = new Error("test error");
      const res = sequence([ok<number, Error>(1), err<Error, number>(error), ok<number, Error>(3)]);
      expect(res.toObject()).toEqual(err(error).toObject());
    });
  });

  describe("traverse", () => {
    it("should map and collect all value values", () => {
      const result = traverse([1, 2, 3], (value) => ok(value * 2));

      expect(result.toObject()).toEqual(ok([2, 4, 6]).toObject());
    });

    it("should stop mapping after the first error", () => {
      const mapper = vi.fn((value: number) =>
        value === 2 ? err<string, number>("error") : ok<number, string>(value),
      );

      expect(traverse([1, 2, 3], mapper).toObject()).toEqual(err("error").toObject());
      expect(mapper).toHaveBeenCalledTimes(2);
    });

    it("should return value with an empty array for empty input", () => {
      expect(traverse([], () => err("error")).toObject()).toEqual(ok([]).toObject());
    });
  });
});
