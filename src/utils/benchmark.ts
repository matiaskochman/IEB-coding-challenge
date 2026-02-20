import type { BenchmarkResult } from "../types.ts";

/**
 * Measure performance of a function execution.
 *
 * @param fn - Function to measure
 * @param inputSize - Size of input (for reporting)
 * @returns Benchmark metrics including duration and memory usage
 *
 * @example
 * ```ts
 * const metrics = measurePerformance(() => route([1,2,3], 3), 3);
 * console.log(formatMetrics(metrics));
 * ```
 */
export function measurePerformance<T>(
  fn: () => T,
  inputSize: number,
): BenchmarkResult & { result: T } {
  // Measure initial memory
  const startMemory = getMemoryUsage();

  // Measure execution time with high precision
  const startTime = performance.now();

  const result = fn();

  const endTime = performance.now();
  const endMemory = getMemoryUsage();

  const duration = endTime - startTime;
  const memoryUsed = Math.max(0, endMemory - startMemory);

  return {
    duration,
    memoryUsed,
    inputSize,
    operations: inputSize * 2, // Approximate: one pass through array
    result,
  };
}

/**
 * Get current memory usage in bytes.
 */
function getMemoryUsage(): number {
  if (typeof process !== "undefined" && process.memoryUsage) {
    return process.memoryUsage().heapUsed;
  }
  return 0;
}

/**
 * Format benchmark metrics for human-readable output.
 *
 * @param metrics - Benchmark result to format
 * @returns Formatted string with color-coded metrics
 */
export function formatMetrics(metrics: BenchmarkResult): string {
  const { duration, memoryUsed, inputSize, operations } = metrics;

  // Format duration with appropriate unit
  let durationStr: string;
  if (duration < 1) {
    durationStr = `${(duration * 1000).toFixed(2)}µs`;
  } else if (duration < 1000) {
    durationStr = `${duration.toFixed(2)}ms`;
  } else {
    durationStr = `${(duration / 1000).toFixed(2)}s`;
  }

  // Format memory with appropriate unit
  let memoryStr: string;
  if (memoryUsed < 1024) {
    memoryStr = `${memoryUsed}B`;
  } else if (memoryUsed < 1024 * 1024) {
    memoryStr = `${(memoryUsed / 1024).toFixed(2)}KB`;
  } else {
    memoryStr = `${(memoryUsed / (1024 * 1024)).toFixed(2)}MB`;
  }

  // Calculate throughput
  const throughput = inputSize / (duration / 1000); // elements per second
  let throughputStr: string;
  if (throughput >= 1_000_000) {
    throughputStr = `${(throughput / 1_000_000).toFixed(2)}M`;
  } else if (throughput >= 1000) {
    throughputStr = `${(throughput / 1000).toFixed(2)}K`;
  } else {
    throughputStr = `${throughput.toFixed(0)}`;
  }

  return `
┌───────────────────────────────────────────────────────────────────┐
│  BENCHMARK RESULTS                                                │
├───────────────────────────────────────────────────────────────────┤
│  Input Size:      ${String(inputSize).padStart(12)} elements      │
│  Duration:        ${durationStr.padStart(12)}                     │
│  Throughput:      ${`${throughputStr} ops/s`.padStart(12)}        │
│  Operations:      ${String(operations).padStart(12)}              │
`;
}

/**
 * Run multiple benchmark iterations and return statistics.
 *
 * @param fn - Function to benchmark
 * @param inputSize - Size of input
 * @param iterations - Number of times to run (default: 5)
 * @returns Aggregate statistics
 */
export function benchmarkIterations<T>(
  fn: () => T,
  inputSize: number,
  iterations: number = 5,
): {
  min: number;
  max: number;
  mean: number;
  median: number;
  results: BenchmarkResult[];
} {
  const results: BenchmarkResult[] = [];

  for (let i = 0; i < iterations; i++) {
    const metrics = measurePerformance(fn, inputSize);
    results.push(metrics);
  }

  const durations = results.map((r) => r.duration).sort((a, b) => a - b);

  const min = durations[0]!;
  const max = durations[durations.length - 1]!;
  const mean = durations.reduce((a, b) => a + b, 0) / durations.length;
  const median =
    durations.length % 2 === 0
      ? (durations[durations.length / 2 - 1]! +
          durations[durations.length / 2]!) /
        2
      : durations[Math.floor(durations.length / 2)]!;

  return { min: min!, max: max!, mean, median, results };
}
