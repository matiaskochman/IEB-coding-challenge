import type { RouteResult } from "./types.ts";

/**
 * Validates that all values are positive integers (>= 1, no decimals).
 * Throws a TypeError if any value is invalid.
 */
function validatePositiveIntegers(target: number, venues: number[]): void {
  if (!Number.isInteger(target) || target <= 0) {
    throw new TypeError(
      `All values must be positive integers (>= 1). Received: ${target}`
    );
  }
  for (const v of venues) {
    if (!Number.isInteger(v) || v <= 0) {
      throw new TypeError(
        `All values must be positive integers (>= 1). Received: ${v}`
      );
    }
  }
}

/**
 * Smart Order Router - O(n) Two Sum Algorithm
 *
 * Finds two venues whose prices sum exactly to the target value.
 * Uses HashMap for O(n) time complexity and O(n) space complexity.
 *
 * @param venues - Array of venue prices
 * @param target - Target sum to find
 * @returns Tuple of two indices [i, j] where venues[i] + venues[j] === target,
 *          or empty array if no solution exists
 *
 * @example
 * ```ts
 * route([10, 20, 30, 40], 50) // Returns [0, 3] (10 + 40 = 50)
 * route([5, 15, 25], 100)      // Returns [] (no solution)
 * ```
 */
export function route(venues: number[], target: number): RouteResult {
  validatePositiveIntegers(target, venues);
  // Edge case: need at least 2 elements
  if (venues.length < 2) {
    return [];
  }

  // HashMap to store seen values: value -> index
  // Using Map for O(1) lookups and to handle duplicates correctly
  const seen = new Map<number, number>();

  for (let i = 0; i < venues.length; i++) {
    const price = venues[i]!;
    const complement = target - price;

    // Check if complement exists in our map
    if (seen.has(complement)) {
      const j = seen.get(complement)!;
      // Return first match found (earliest index priority)
      return [j, i];
    }

    // Only store if not already present - preserves first occurrence
    // This allows same-value pairs (e.g., [5, 5] with target 10)
    if (!seen.has(price)) {
      seen.set(price, i);
    }
  }

  // No solution found
  return [];
}

/**
 * Find ALL possible routes that sum to target.
 *
 * @param venues - Array of venue prices
 * @param target - Target sum to find
 * @returns Array of index pairs, ordered by first index then second
 *
 * @example
 * ```ts
 * routeAll([1, 2, 3, 4, 5], 6) // Returns [[0, 4], [1, 3]] (1+5, 2+4)
 * routeAll([3, 3, 3], 6)       // Returns [[0, 1], [0, 2], [1, 2]]
 * ```
 */
export function routeAll(venues: number[], target: number): RouteResult[] {
  validatePositiveIntegers(target, venues);
  if (venues.length < 2) {
    return [];
  }

  const results: RouteResult[] = [];
  const seen = new Map<number, number[]>();

  // First pass: group indices by value
  for (let i = 0; i < venues.length; i++) {
    const price = venues[i]!;
    if (!seen.has(price)) {
      seen.set(price, []);
    }
    seen.get(price)!.push(i);
  }

  // Second pass: find all pairs
  for (let i = 0; i < venues.length; i++) {
    const price = venues[i]!;
    const complement = target - price;

    if (seen.has(complement)) {
      const complementIndices = seen.get(complement)!;

      for (const j of complementIndices) {
        // Ensure we only count each pair once and j > i to avoid duplicates
        if (j > i) {
          results.push([i, j]);
        }
      }
    }
  }

  return results;
}

/**
 * Optimized route finder that stops at first solution.
 * Alias for route() for semantic clarity.
 */
export const routeFirst = route;

/**
 * Validate if a route result is valid (non-empty).
 */
export function isValidRoute(result: RouteResult): result is [number, number] {
  return result.length === 2;
}

/**
 * Calculate the actual sum from a route result.
 * Returns undefined for empty routes.
 */
export function calculateRouteSum(
  venues: number[],
  result: RouteResult
): number | undefined {
  if (!isValidRoute(result)) {
    return undefined;
  }
  return venues[result[0]!]! + venues[result[1]!]!;
}
