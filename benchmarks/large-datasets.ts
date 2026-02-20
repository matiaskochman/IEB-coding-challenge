import { route } from "../src/router.ts";
import { measurePerformance, formatMetrics, benchmarkIterations } from "../src/utils/benchmark.ts";

console.log("⚡ Smart Order Router - Large Dataset Benchmarks\n");

// Generate dataset with specific characteristics
function generateDataset(size: number, pattern: "random" | "sorted" | "worst" = "random"): number[] {
  switch (pattern) {
    case "sorted":
      return Array.from({ length: size }, (_, i) => (i + 1) * 10);
    case "worst":
      return Array.from({ length: size }, (_, i) => (i + 1) * 2);
    default:
      return Array.from({ length: size }, () => Math.floor(Math.random() * size * 100) + 1);
  }
}

// Benchmark configurations
const benchmarks = [
  { name: "Small (1K)", size: 1_000, target: "random" as const },
  { name: "Medium (10K)", size: 10_000, target: "random" as const },
  { name: "Large (100K)", size: 100_000, target: "random" as const },
  { name: "Very Large (1M)", size: 1_000_000, target: "random" as const },
  { name: "Massive (10M)", size: 10_000_000, target: "random" as const },
  { name: "Huge (100M)", size: 100_000_000, target: "random" as const },
];

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 Single-Run Benchmarks (Random Data)");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

const results: Array<{ name: string; size: number; duration: number }> = [];

// Iterate through each benchmark configuration to measure execution time for various dataset scales
for (const { name, size } of benchmarks) {
  console.log(`Testing ${name}...`);
  const data = generateDataset(size);
  const randomTarget = Math.floor(Math.random() * size * 50) + 1;

  const metrics = measurePerformance(() => route(data, randomTarget), size);
  results.push({ name, size, duration: metrics.duration });

  console.log(formatMetrics(metrics));
  console.log();
}

// Summary table
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📈 Performance Summary");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log(`{"Name":${" ".repeat(18)} | "Size":${" ".repeat(10)} | "Time":${" ".repeat(10)} | "Throughput"}`);
console.log("─".repeat(75));

// Loop through collected results to display a formatted table with throughput (ops/s) calculations
for (const r of results) {
  const throughput = `${(r.size / (r.duration / 1000)).toExponential(2)} ops/s`;
  console.log(
    `${r.name.padEnd(23)} | ${String(r.size).padEnd(13)} | ${r.duration.toFixed(2).padStart(6)}ms | ${throughput}`
  );
}
console.log();

// Worst-case benchmarks (no solution)
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("🔥 Worst-Case Benchmarks (No Solution)");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

const worstCaseSizes = [1000, 10000, 100000, 1000000];

// Test the algorithm's performance when no solution exists, forcing an exhaustive search of the dataset
for (const size of worstCaseSizes) {
  console.log(`Testing ${size.toLocaleString()} elements (worst case)...`);
  const data = generateDataset(size, "worst");
  const target = size * 100 + 1; // Impossible target (larger than any possible sum)

  const metrics = measurePerformance(() => route(data, target), size);
  console.log(`Duration: ${metrics.duration.toFixed(2)}ms`);
  console.log(`Throughput: ${(size / (metrics.duration / 1000)).toExponential(2)} ops/s`);
  console.log();
}


// Verify O(n) complexity
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("🔬 Time Complexity Verification");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

console.log("Testing linear scaling (time should scale ~linearly with input size):\n");

const complexitySizes = [5000, 10000, 20000, 40000, 80000];
const complexityResults: Array<{ size: number; time: number }> = [];

// Collect timing data for specific size increments to prepare for algorithmic complexity comparison
for (const size of complexitySizes) {
  const data = generateDataset(size, "worst");
  const { duration } = measurePerformance(() => route(data, size * 100 + 1), size);
  complexityResults.push({ size, time: duration });
  console.log(`${String(size).padStart(7)} elements: ${duration.toFixed(2)}ms`);
}

console.log("\nComplexity analysis (comparing consecutive runs):");
// Compare the growth ratio of input size vs. execution time to verify O(n) linear efficiency
for (let i = 1; i < complexityResults.length; i++) {
  const sizeRatio = complexityResults[i].size / complexityResults[i - 1].size;
  const timeRatio = complexityResults[i].time / complexityResults[i - 1].time;
  const efficiency = timeRatio / sizeRatio;
  const status = efficiency < 1.5 ? "✅" : efficiency < 2.5 ? "⚠️" : "❌";
  console.log(
    `  ${status} Size ×${sizeRatio.toFixed(1)}: Time ×${timeRatio.toFixed(2)} (efficiency: ${efficiency.toFixed(2)})`
  );
}

console.log("\n✅ All benchmarks completed!");

function calculateStdDev(values: number[], mean: number): number {
  const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
  const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(avgSquaredDiff);
}