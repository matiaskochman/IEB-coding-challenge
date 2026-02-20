import { describe, test, expect } from "vitest";
import { route, routeAll } from "../src/router.ts";
import { measurePerformance } from "../src/utils/benchmark.ts";

describe("Performance Benchmarks", () => {
  test("should handle 1K elements efficiently", () => {
    // +1 ensures values are in range [1, 10000] (no zeros)
    const data = Array.from({ length: 1000 }, () => Math.floor(Math.random() * 10000) + 1);
    const { duration, result } = measurePerformance(() => route(data, 9999), 1000);

    expect(duration).toBeLessThan(10); // Should be under 10ms
    expect(Array.isArray(result)).toBe(true);
  });

  test("should handle 10K elements efficiently", () => {
    // +1 ensures values are in range [1, 100000] (no zeros)
    const data = Array.from({ length: 10000 }, () => Math.floor(Math.random() * 100000) + 1);
    const { duration, result } = measurePerformance(() => route(data, 99999), 10000);

    expect(duration).toBeLessThan(20); // Should be under 20ms
    expect(Array.isArray(result)).toBe(true);
  });

  test("should handle 100K elements efficiently", () => {
    // +1 ensures values are in range [1, 1000000] (no zeros)
    const data = Array.from({ length: 100000 }, () => Math.floor(Math.random() * 1000000) + 1);
    const { duration, result } = measurePerformance(() => route(data, 999999), 100000);

    expect(duration).toBeLessThan(50); // Should be under 50ms
    expect(Array.isArray(result)).toBe(true);
  });

  test("should verify O(n) time complexity", () => {
    // Test at different scales - time should scale linearly with size
    const sizes = [1000, 10000, 50000];
    const times: number[] = [];

    for (const size of sizes) {
      // +1 ensures no zeros; use a target that won't be found (forces full traversal)
      const data = Array.from({ length: size }, () => Math.floor(Math.random() * size * 10) + 1);
      const impossibleTarget = size * 10 * 2 + 1; // guaranteed above any possible sum
      const { duration } = measurePerformance(() => route(data, impossibleTarget), size);
      times.push(duration);
    }

    // Time ratio should roughly match size ratio
    const sizeRatio = sizes[1]! / sizes[0]!;
    const timeRatio = times[1]! / times[0]!;

    // Allow some variance (factor of 3 for modern CPU with caching, JIT, etc.)
    expect(timeRatio).toBeGreaterThan(0);
    expect(timeRatio).toBeLessThan(sizeRatio * 3);
  });

  test("should handle worst case efficiently (no solution)", () => {
    // Even numbers starting at 2 (all positive). Target 1 = impossible (odd, and 1 is not in array)
    const data = Array.from({ length: 50000 }, (_, i) => (i + 1) * 2); // [2, 4, 6, ...]
    const target = 1; // Odd number - no solution possible with even values

    const { duration } = measurePerformance(() => route(data, target), 50000);

    expect(duration).toBeLessThan(20); // Should still be fast even for worst case
  });

  test("should handle best case efficiently (solution at start)", () => {
    // Fill remaining elements with 1 (valid positive integer) instead of 0
    const data = [100, 1, 2, 3, 4, 5, ...Array.from({ length: 99993 }, () => 1)];
    const target = 100 + 1; // First two elements sum to target

    const { duration } = measurePerformance(() => route(data, target), data.length);

    expect(duration).toBeLessThan(5); // Should be very fast
  });

  test("routeAll should be efficient for finding all solutions", () => {
    // +1 ensures values are in range [1, 500] (no zeros)
    const data = Array.from({ length: 1000 }, () => Math.floor(Math.random() * 500) + 1);
    const { duration, result } = measurePerformance(() => routeAll(data, 500), 1000);

    expect(duration).toBeLessThan(50); // routeAll is slower but still reasonable
    expect(Array.isArray(result)).toBe(true);
  });

  test("should handle memory efficiently", () => {
    const data = Array.from({ length: 100000 }, () => Math.floor(Math.random() * 1000000) + 1);
    const { memoryUsed } = measurePerformance(() => route(data, 999999), 100000);

    // Memory should be reasonable (<10MB for the Map)
    const maxMemory = 10 * 1024 * 1024; // 10MB
    expect(memoryUsed).toBeLessThan(maxMemory);
  });

  test("should handle duplicate values efficiently", () => {
    const data = Array.from({ length: 10000 }, () => 5); // All same value
    const target = 10; // 5 + 5 = 10

    const { duration, result } = measurePerformance(() => route(data, target), 10000);

    expect(duration).toBeLessThan(10);
    expect(result).toEqual([0, 1]); // First two elements
  });
});

describe("Edge Cases Performance", () => {
  test("should handle very large numbers", () => {
    const data = [Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER, 1, 2];
    const target = Number.MAX_SAFE_INTEGER;

    const { duration, result } = measurePerformance(() => route(data, target), data.length);

    expect(duration).toBeLessThan(5);
    // (MAX_SAFE_INTEGER - 1) + 1 = MAX_SAFE_INTEGER (indices 0 and 2)
    expect(result).toEqual([0, 2]);
  });

  test("should throw for non-positive integers in venues", () => {
    expect(() => route([0, 5, 10], 15)).toThrow(TypeError);
    expect(() => route([-5, 10, 15], 20)).toThrow(TypeError);
    expect(() => route([1.5, 3], 5)).toThrow(TypeError);
  });

  test("should throw for non-positive integer target", () => {
    expect(() => route([5, 10], 0)).toThrow(TypeError);
    expect(() => route([5, 10], -1)).toThrow(TypeError);
    expect(() => route([5, 10], 5.5)).toThrow(TypeError);
  });

  test("should handle spread of small positive integers efficiently", () => {
    // Tests with a pure positive-integer dataset similar to the old "negative numbers" perf test
    const data = Array.from({ length: 10000 }, () => Math.floor(Math.random() * 20000) + 1);
    const target = 10000;

    const { duration } = measurePerformance(() => route(data, target), 10000);

    expect(duration).toBeLessThan(15);
  });

  test("should handle spread of positive integers with known pair", () => {
    const data = [3, 10, 5, 8, 2, 4, 7, 6];
    const target = 10; // 3+7, 2+8, 4+6 are all valid

    const { duration, result } = measurePerformance(() => route(data, target), data.length);

    expect(duration).toBeLessThan(5);
    expect(isValidPair(result, data, target)).toBe(true);
  });
});

function isValidPair(result: number[], data: number[], target: number): boolean {
  if (result.length !== 2) return false;
  const i = result[0]!;
  const j = result[1]!;
  return (data[i]! + data[j]!) === target;
}
