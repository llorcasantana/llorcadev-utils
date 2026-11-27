# llorcadev-utils

**TypeScript utilities for the boring parts of real projects** — the ones you rewrite in every codebase and always get slightly wrong: resetting a reactive form without losing its reference, adding money without float error, finding free slots in a schedule, retrying a flaky request.

[![npm version](https://badge.fury.io/js/llorcadev-utils.svg)](https://badge.fury.io/js/llorcadev-utils)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Zero runtime dependencies. ESM + CommonJS + types. Tree-shakeable: import one function, ship one function.

## Installation

```bash
npm install llorcadev-utils
# yarn add llorcadev-utils · pnpm add llorcadev-utils
```

## What's inside

### Reset reactive form state, in place — `useFieldReseter`

Resetting a Vue `reactive` (or any shared object) is annoying: you can't replace the object without losing the reference everyone else holds. This resets every field by type, **in place**, keeping keys and reference.

```ts
import { useFieldReseter } from "llorcadev-utils";

const product = { title: "T-Shirt", price: 25, active: true, tags: ["new"], meta: { stock: 15 } };

useFieldReseter(product);
// { title: "", price: 0, active: false, tags: [], meta: { stock: 0 } }

useFieldReseter(product, {
  skip: ["status"],                          // don't touch these keys
  rules: { byKey: { price: 1, status: "draft" } }, // custom defaults per key
});
```

`Date`s, class instances, `Map`s and functions are left untouched — they are not form fields, and nulling them silently would destroy data. Aliases: `useFieldResetter`, `resetFields`. → [Full docs](./docs/useFieldReseter.md)

### Exact money, in cents — `money`

JavaScript has no decimal type: `0.1 + 0.2 !== 0.3`. This module stores integer minor units, parses from strings so no float error sneaks in, refuses to mix currencies, and splits amounts **without ever losing a cent**.

```ts
import { money, addMoney, splitMoney, formatMoney } from "llorcadev-utils";

money("19.99").cents;                              // 1999, exactly
addMoney(money("10.00"), money("2.50")).cents;     // 1250
addMoney(money("1.00", "USD"), money("1.00", "EUR")); // throws — different currencies

splitMoney(money("100.00"), 3).map(m => m.cents);  // [3334, 3333, 3333] — sums to 100.00
formatMoney(money("19.99"), "en-US");              // "$19.99"
formatMoney(money("500", "JPY"), "en-US");         // "¥500" — JPY has 0 decimals, KWD has 3
```

Also: `subtractMoney`, `sumMoney`, `multiplyMoney` (with explicit rounding: `half-up`, `half-even`, `down`, `up`), `compareMoney`, `fromCents`, `currencyExponent`. → [Full docs](./docs/money.md)

### Time intervals and free slots — `intervals`

The overlap logic every booking, calendar and availability feature rewrites by hand — half-open `[start, end)`, so a slot ending at 10:00 and one starting at 10:00 do **not** overlap.

```ts
import { overlaps, mergeIntervals, findFreeSlots } from "llorcadev-utils";

overlaps({ start: h(9), end: h(11) }, { start: h(10), end: h(12) }); // true
overlaps({ start: h(9), end: h(10) }, { start: h(10), end: h(11) }); // false — they just touch

findFreeSlots(busy, dayStart, dayEnd, minDuration);
// → the gaps inside the window, optionally filtered by minimum length
```

Also: `overlapMs`, `isFree`, `normalizeInterval`. → [Full docs](./docs/intervals.md)

### Retries with backoff — `retry`, `sleep`, `debounce`

```ts
import { retry, debounce } from "llorcadev-utils";

const data = await retry(() => fetchJson(url), {
  retries: 4,          // total attempts
  baseDelayMs: 200,    // 200ms, 400ms, 800ms… with jitter, capped at 5s
  shouldRetry: (err) => !(err instanceof FatalError),
  onRetry: (err, attempt) => log("retrying", attempt, err),
});

const onSearch = debounce((q: string) => search(q), 300); // typed, with .cancel()
```

→ [Full docs](./docs/retry.md)

### SSR-safe device detection — `useDeviceInfo`

Device type from viewport width (Bulma breakpoints by default, custom ones if you pass them). Unlike most snippets, it does **not** crash on the server: with no `window` it returns a neutral `"desktop"` fallback.

```ts
import { getDeviceType, getDeviceInfo, onDeviceChange } from "llorcadev-utils";

getDeviceType(500);   // "mobile"
getDeviceInfo();      // { type: "desktop", width: 1366, height: 768 } — or { type: "desktop", width: 0, height: 0 } on the server

const off = onDeviceChange((info) => console.log(info.type)); // only fires when size actually changes
off();
```

→ [Full docs](./docs/useDeviceInfo.md)

### Spanish-friendly slugs — `slugify`

```ts
import { slugify } from "llorcadev-utils";

slugify("Camiseta Niño ¡Oferta!");  // "camiseta-nino-oferta"
slugify("Árbol de Navidad 2026");   // "arbol-de-navidad-2026"
slugify("uno dos tres cuatro", { maxLength: 12 }); // "uno-dos" — cuts on a word boundary
```

### Typed collections — `groupBy`, `dedupeBy`, `chunk`

```ts
import { groupBy, dedupeBy, chunk } from "llorcadev-utils";

groupBy(orders, (o) => o.status);        // Record<string, Order[]>
groupByMap(orders, (o) => o.customerId); // Map<number, Order[]> — keys keep their type
dedupeBy(items, (i) => i.id);            // first of each id wins
chunk([1, 2, 3, 4, 5], 2);               // [[1, 2], [3, 4], [5]]
```

→ [Full docs](./docs/text-and-collections.md)

## Development

```bash
npm install
npm test        # vitest — 37 tests
npm run build   # tsup → dist/ (ESM, CJS and .d.ts)
npm run typecheck
```

## Contributing

Contributions are welcome — especially a failing case: an input a correct utility must handle (a split that loses a cent, an interval that shouldn't overlap, a slug that breaks). Add it as a test, then make it pass.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/my-feature`)
5. Open a pull request

## Changelog

### 1.1.0

- **The package actually works now**: real build (ESM + CJS + types via tsup), proper `exports` map, MIT `LICENSE` file. Previously `main` pointed at a `.d.ts` file with no JavaScript behind it.
- New: `money` (exact cents arithmetic, currency-safe, lossless splits), `intervals` (overlaps, merging, free slots), `retry` / `sleep` / `debounce`, `slugify`, `groupBy` / `groupByMap` / `dedupeBy` / `chunk`.
- `useFieldReseter`: `Date`s, class instances and functions are no longer reset to `null`. `ResetRules` is properly typed. Aliases `useFieldResetter` and `resetFields` added.
- `useDeviceInfo`: SSR-safe (no more crash without `window`), custom breakpoints, `onDeviceChange` only fires on real size changes and accepts `{ immediate: false }`.
- Tests: 37, with vitest. The `test` script is no longer the npm placeholder that always failed.

## License

MIT — see [LICENSE](./LICENSE).

## Author

Created by [llorcasantana](https://github.com/llorcasantana). If this saved you an afternoon, a star ⭐ helps more than you'd think.
