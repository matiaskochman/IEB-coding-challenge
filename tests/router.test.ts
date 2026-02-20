import { describe, test, expect } from "vitest";
import { route, routeAll, isValidRoute, calculateRouteSum } from "../src/router.ts";

describe("Smart Order Router - route()", () => {
  test("should find a basic solution", () => {
    const result = route([10, 20, 30, 40, 50], 70);
    // 30 + 40 = 70 (indices 2 and 3)
    debugger
    expect(result).toEqual([2, 3]);
  });

  test("should return empty array when no solution exists", () => {
    const result = route([5, 15, 25, 35], 100);
    expect(result).toEqual([]);
  });

  test("should handle duplicate values correctly", () => {
    const result = route([5, 5, 10, 15], 10);
    expect(result).toEqual([0, 1]);
  });

  test("should prevent using the same index twice", () => {
    const result = route([5], 10);
    expect(result).toEqual([]);
  });

  test("should handle empty array", () => {
    const result = route([], 10);
    expect(result).toEqual([]);
  });

  test("should handle single element", () => {
    const result = route([5], 10);
    expect(result).toEqual([]);
  });

  test("should handle two elements that match", () => {
    const result = route([3, 7], 10);
    expect(result).toEqual([0, 1]);
  });

  test("should handle two elements that don't match", () => {
    const result = route([3, 8], 10);
    expect(result).toEqual([]);
  });

  test("should return first solution found", () => {
    // [1,9] and [2,8] and [3,7] all sum to 10
    const result = route([1, 9, 2, 8, 3, 7], 10);
    // First match should be [0, 1] = 1 + 9
    expect(result).toEqual([0, 1]);
  });

  test("should throw for negative numbers in venues", () => {
    expect(() => route([-10, 5, 15], 20)).toThrow(TypeError);
  });

  test("should throw for zero in venues", () => {
    expect(() => route([0, 5, 10], 15)).toThrow(TypeError);
  });

  test("should throw for zero as target", () => {
    expect(() => route([5, 10], 0)).toThrow(TypeError);
  });

  test("should throw for negative target", () => {
    expect(() => route([5, 10], -5)).toThrow(TypeError);
  });

  test("should throw for float values in venues", () => {
    expect(() => route([1.5, 3], 5)).toThrow(TypeError);
  });

  test("should throw for float target", () => {
    expect(() => route([2, 3], 5.5)).toThrow(TypeError);
  });

  test("should handle all same values", () => {
    const result = route([5, 5, 5, 5], 10);
    expect(result).toEqual([0, 1]); // First two 5s
  });

  test("should handle large numbers", () => {
    const result = route([1000000, 2000000, 3000000], 3000000);
    // 1000000 + 2000000 = 3000000 (indices 0 and 1)
    expect(result).toEqual([0, 1]);
  });

  test("should handle solution at the end of array", () => {
    const result = route([1, 2, 3, 4, 5, 95], 100);
    expect(result).toEqual([4, 5]); // 5 + 95 = 100
  });

  test("should handle solution at the beginning of array", () => {
    const result = route([5, 95, 1, 2, 3], 100);
    expect(result).toEqual([0, 1]); // 5 + 95 = 100
  });

  test("should preserve first occurrence for duplicates", () => {
    // [2, 3, 2, 3] target 5
    // First 2 at index 0, first 3 at index 1
    const result = route([2, 3, 2, 3], 5);
    expect(result).toEqual([0, 1]);
  });

  test("should not find solution with single occurrence", () => {
    const result = route([5, 10, 15], 10);
    expect(result).toEqual([]); // 5 + 5 = 10 but only one 5 exists
  });
});

describe("Smart Order Router - routeAll()", () => {
  test("should find all solutions", () => {
    const result = routeAll([1, 2, 3, 4, 5], 6);
    expect(result).toEqual([
      [0, 4], // 1 + 5
      [1, 3], // 2 + 4
    ]);
  });

  test("should return empty array when no solutions exist", () => {
    const result = routeAll([1, 2, 3], 100);
    expect(result).toEqual([]);
  });

  test("should handle duplicates correctly", () => {
    const result = routeAll([3, 3, 3], 6);
    expect(result).toEqual([
      [0, 1],
      [0, 2],
      [1, 2],
    ]);
  });

  test("should return sorted results", () => {
    const result = routeAll([5, 1, 4, 2, 3], 6);
    // Pairs summing to 6: (1,5), (2,4), (3,3 but only one 3)
    // Actually values are [5, 1, 4, 2, 3] with indices [0, 1, 2, 3, 4]
    // 5+1=6 -> [0, 1] or [1, 0]
    // 4+2=6 -> [2, 3] or [3, 2]
    // 3+3=6 -> need two 3s, only one exists
    // Valid pairs by index: [0, 1], [2, 3] (but ordered with i < j)
    // Actually: values: [5, 1, 4, 2, 3]
    // i=0 (5): complement=1, j=1 -> [0, 1]
    // i=1 (1): complement=5, j=0 (but 0<1, skip)
    // i=2 (4): complement=2, j=3 -> [2, 3]
    // i=3 (2): complement=4, j=2 (but 2<3, skip)
    // i=4 (3): complement=3, j=4 (but 4==4, skip)
    expect(result).toEqual([
      [0, 1],
      [2, 3],
    ]);
  });

  test("should handle empty array", () => {
    const result = routeAll([], 10);
    expect(result).toEqual([]);
  });

  test("should handle single element", () => {
    const result = routeAll([5], 10);
    expect(result).toEqual([]);
  });

  test("should handle multiple duplicate pairs", () => {
    const result = routeAll([1, 1, 2, 2], 3);
    // 1+2=3: [0,2], [0,3], [1,2], [1,3]
    expect(result).toEqual([
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
    ]);
  });
});

describe("Smart Order Router - isValidRoute()", () => {
  test("should return true for valid route", () => {
    expect(isValidRoute([0, 1])).toBe(true);
  });

  test("should return false for empty route", () => {
    expect(isValidRoute([])).toBe(false);
  });
});

describe("Smart Order Router - calculateRouteSum()", () => {
  test("should calculate sum for valid route", () => {
    const venues = [10, 20, 30];
    const result: [number, number] = [0, 2];
    expect(calculateRouteSum(venues, result)).toBe(40); // 10 + 30
  });

  test("should return undefined for empty route", () => {
    const venues = [10, 20, 30];
    const result: [] = [];
    expect(calculateRouteSum(venues, result)).toBeUndefined();
  });
});
