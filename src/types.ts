/**
 * Route result type - tuple of two indices or empty array for no solution
 */
export type RouteResult = [number, number] | [];

/**
 * Benchmark metrics for performance analysis
 */
export interface BenchmarkResult {
  /** Execution time in milliseconds */
  duration: number;
  /** Memory used in bytes */
  memoryUsed: number;
  /** Size of input array */
  inputSize: number;
  /** Number of operations performed (approximate) */
  operations: number;
}

/**
 * Venue with price information
 */
export interface Venue {
  /** Unique identifier for the venue */
  id: string;
  /** Price at this venue */
  price: number;
  /** Venue name for display */
  name?: string;
}

/**
 * Enhanced route result with venue details
 */
export interface DetailedRouteResult {
  /** First venue in the route */
  venue1: Venue;
  /** Second venue in the route */
  venue2: Venue;
  /** Indices in the original array */
  indices: [number, number];
}
