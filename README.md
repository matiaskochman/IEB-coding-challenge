# Smart Order Router

A high-performance order routing system in TypeScript using Bun runtime. The core algorithm finds two venues whose prices sum exactly to a target value - a classic Two Sum problem optimized for O(n) time complexity.

## Features

- **O(n) Time Complexity**: Single-pass algorithm using HashMap
- **O(n) Space Complexity**: Efficient memory usage
- **First-Match Semantics**: Returns earliest solution for consistency
- **Duplicate Handling**: Correctly handles same-value pairs
- **All Solutions**: Optional `routeAll()` for finding all possible pairs
- **Comprehensive Tests**: Full test coverage including edge cases
- **Performance Benchmarks**: Built-in benchmarking utilities

## Installation

```bash
bun install
```

## Usage

### Basic Routing

```typescript
import { route } from "./src/router.ts";

const venues = [10, 20, 30, 40, 50];
const target = 70;

const result = route(venues, target);
console.log(result); // [0, 3] - venues[0] + venues[3] = 10 + 40 = 70
```

### Finding All Solutions

```typescript
import { routeAll } from "./src/router.ts";

const venues = [1, 2, 3, 4, 5];
const target = 6;

const results = routeAll(venues, target);
console.log(results); // [[0, 4], [1, 3]] - 1+5 and 2+4
```

### Result Validation

```typescript
import { isValidRoute, calculateRouteSum } from "./src/router.ts";

const result = route([10, 20, 30], 50);

if (isValidRoute(result)) {
  const sum = calculateRouteSum([10, 20, 30], result);
  console.log(`Found route with sum: ${sum}`);
}
```

## Scripts

```bash
# Run demo examples
bun run dev

# Run all tests
bun test

# Run tests in watch mode
bun run test:watch

# Run performance benchmarks
bun run benchmark

# Build for production
bun run build
```

## API Reference

### `route(venues: number[], target: number): RouteResult`

Finds the first pair of venues whose prices sum to the target.

**Returns:** `[number, number] | []` - Tuple of two indices or empty array

**Complexity:** O(n) time, O(n) space

### `routeAll(venues: number[], target: number): RouteResult[]`

Finds all pairs of venues whose prices sum to the target.

**Returns:** Array of index tuples

**Complexity:** O(n²) worst case for all pairs

### `isValidRoute(result: RouteResult): result is [number, number]`

Type guard to check if a route result is valid.

### `calculateRouteSum(venues: number[], result: RouteResult): number | undefined`

Calculates the actual sum from a route result.

## Performance

Expected performance on modern hardware:

| Input Size | Expected Time |
|------------|---------------|
| 1K         | < 1ms         |
| 10K        | < 2ms         |
| 100K       | < 5ms         |
| 1M         | ~ 5ms         |
| 10M        | ~ 50ms        |

## Algorithm Design

The algorithm uses a HashMap to store seen values, enabling O(1) lookups:

1. Iterate through each venue price
2. Calculate the complement (target - current price)
3. Check if complement exists in the map
4. If found, return the pair; otherwise, store current value

This approach guarantees O(n) time complexity regardless of input distribution.

## Edge Cases Handled

- Empty arrays
- Single element arrays
- No solution exists
- Duplicate values
- Negative numbers
- Same index prevention
- Large numbers (up to Number.MAX_SAFE_INTEGER)

## License

MIT
