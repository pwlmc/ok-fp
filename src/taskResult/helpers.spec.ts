import { describe, expect, it } from "vitest";
import { err, ok } from "../result/constructors.js";
import { taskErr, taskOk } from "./constructors.js";
import { allTaskResults } from "./helpers.js";

describe("taskOk helpers", () => {
  describe("allTaskResults", () => {
    it("should resolve all taskOks and return a value with an array of values", async () => {
      const result = await allTaskResults([taskOk(1), taskOk(2), taskOk(3)]).run();
      expect(result.toObject()).toEqual(ok([1, 2, 3]).toObject());
    });

    it("should return an empty value array for empty input", async () => {
      const result = await allTaskResults([]).run();
      expect(result.toObject()).toEqual(ok([]).toObject());
    });

    it("should return the first error if any taskOk is error", async () => {
      const error = new Error("test error");
      const result = await allTaskResults([
        taskOk<number, Error>(1),
        taskErr<Error, number>(error),
        taskOk<number, Error>(3),
      ]).run();
      expect(result.toObject()).toEqual(err(error).toObject());
    });
  });
});
