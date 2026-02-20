import { route, routeAll, isValidRoute, calculateRouteSum } from "./router.ts";
import { measurePerformance, formatMetrics } from "./utils/benchmark.ts";

// ==================== DEMO EXAMPLES ====================

console.log("🚀 Smart Order Router - O(n) Two Sum Algorithm\n");

// Example 1: Basic solution finding
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 Example 1: Basic Solution");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
const venues1 = [10, 20, 30, 40, 50];
const target1 = 70;
const result1 = route(venues1, target1);
console.log(`Venues: [${venues1.join(", ")}]`);
console.log(`Target: ${target1}`);
console.log(`Result: ${isValidRoute(result1) ? `Found at indices [${result1.join(", ")}] (${venues1[result1[0]]} + ${venues1[result1[1]]} = ${target1})` : "No solution found"}`);
console.log();

// Example 2: No solution case
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 Example 2: No Solution");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
const venues2 = [5, 15, 25, 35];
const target2 = 100;
const result2 = route(venues2, target2);
console.log(`Venues: [${venues2.join(", ")}]`);
console.log(`Target: ${target2}`);
console.log(`Result: ${isValidRoute(result2) ? `Found at indices [${result2.join(", ")}]` : "No solution found"}`);
console.log();

// Example 3: Duplicate values
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 Example 3: Duplicate Values");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
const venues3 = [5, 5, 10, 15];
const target3 = 10;
const result3 = route(venues3, target3);
console.log(`Venues: [${venues3.join(", ")}]`);
console.log(`Target: ${target3}`);
console.log(`Result: ${isValidRoute(result3) ? `Found at indices [${result3.join(", ")}] (${venues3[result3[0]]} + ${venues3[result3[1]]} = ${target3})` : "No solution found"}`);
console.log();

// Example 4: Negative numbers (demonstrates validation)
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 Example 4: Negative Numbers (Validation)");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
const venues4 = [-10, 5, 15, -5, 20];
const target4 = 0;
console.log(`Venues: [${venues4.join(", ")}]`);
console.log(`Target: ${target4}`);
try {
  const result4 = route(venues4, target4);
  console.log(`Result: ${isValidRoute(result4) ? `Found at indices [${result4.join(", ")}]` : "No solution found"}`);
} catch (e) {
  console.log(`Result: ✅ Correctly threw ${e instanceof TypeError ? "TypeError" : "Error"}: ${(e as Error).message}`);
}
console.log();

// Example 5: First solution priority
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 Example 5: First Solution Priority");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
const venues5 = [1, 9, 2, 8, 3, 7];
const target5 = 10;
const result5 = route(venues5, target5);
console.log(`Venues: [${venues5.join(", ")}]`);
console.log(`Target: ${target5}`);
console.log(`Result: ${isValidRoute(result5) ? `Found at indices [${result5.join(", ")}] (${venues5[result5[0]]} + ${venues5[result5[1]]} = ${target5})` : "No solution found"}`);
console.log(`Note: Multiple solutions exist, returned first found`);
console.log();

// Example 6: Edge cases
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 Example 6: Edge Cases");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log(`Empty array: ${JSON.stringify(route([], 10))}`);
console.log(`Single element: ${JSON.stringify(route([5], 10))}`);
console.log(`Two elements (match): ${JSON.stringify(route([5, 5], 10))}`);
console.log(`Two elements (no match): ${JSON.stringify(route([5, 6], 10))}`);
console.log();

// Example 7: Finding all solutions
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 Example 7: Find All Solutions");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
const venues7 = [1, 2, 3, 4, 5];
const target7 = 6;
const result7 = routeAll(venues7, target7);
console.log(`Venues: [${venues7.join(", ")}]`);
console.log(`Target: ${target7}`);
console.log(`All solutions:`);
result7.filter((r): r is [number, number] => r.length === 2).forEach(([i, j]) => {
  console.log(`  [${i}, ${j}]: ${venues7[i]} + ${venues7[j]} = ${target7}`);
});
console.log();

// ==================== BENCHMARKS ====================

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("⚡ Performance Benchmarks");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

// Generate large dataset
function generateDataset(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 100000) + 1);
}

// Benchmark with 1M elements
const largeDataset = generateDataset(1_000_000);
const largeTarget = 123456;
const benchmark = measurePerformance(() => route(largeDataset, largeTarget), 1_000_000);

console.log(formatMetrics(benchmark));
console.log(`Route found: ${isValidRoute(benchmark.result) ? "Yes" : "No (worst case - full traversal)"}`);
console.log();

// Benchmark comparison: different sizes
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📈 Scalability Test");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

const sizes = [1000, 10000, 100000, 1000000];
const results: Array<{ size: number; time: number }> = [];

for (const size of sizes) {
  const data = generateDataset(size);
  const { duration } = measurePerformance(() => route(data, 999999), size);
  results.push({ size, time: duration });
  console.log(`${String(size).padStart(8)} elements: ${duration.toFixed(2)}ms`);
}
console.log();

// Verify O(n) complexity
const ratios = results.slice(1).map((r, i) => ({
  ratio: r.time / results[i]!.time,
  sizeRatio: r.size / results[i]!.size,
}));
console.log(`Time complexity verification (should be ~1.0 for O(n)):`);
ratios.forEach(({ ratio, sizeRatio }) => {
  const efficiency = ratio / sizeRatio;
  console.log(`  Size ×${sizeRatio}: Time ×${ratio.toFixed(2)} (efficiency: ${efficiency.toFixed(2)})`);
});

console.log("\n✅ All demos completed successfully!");
