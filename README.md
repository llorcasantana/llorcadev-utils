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

### Async control — `timeout`, `mapLimit`

```ts
import { timeout, mapLimit, TimeoutError } from "llorcadev-utils";

await timeout(fetchJson(url), 3000); // rejects with TimeoutError after 3s

// Promise.all with a speed limit: process 500 files, 4 at a time, order preserved
const thumbs = await mapLimit(files, 4, (file) => makeThumb(file));
```

→ [Full docs](./docs/async.md)

### Business days and relative time — `dates`

```ts
import { addBusinessDays, businessDaysBetween, timeAgo } from "llorcadev-utils";

addBusinessDays(new Date(2026, 0, 2), 1);          // Fri Jan 2 → Mon Jan 5
addBusinessDays(new Date(2026, 0, 2), 1, ["2026-01-05"]); // holiday on Monday → Tue Jan 6
businessDaysBetween(start, end);                    // signed count, weekends/holidays excluded

timeAgo(new Date(Date.now() - 3 * 3600_000));       // "hace 3 horas"
timeAgo(new Date(Date.now() - 3 * 3600_000), "en"); // "3 hours ago"
```

→ [Full docs](./docs/dates.md)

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

### Typed collections — `groupBy`, `sortBy`, `partition`, `chunk`

```ts
import { groupBy, sortBy, dedupeBy, chunk, partition, sumBy } from "llorcadev-utils";

groupBy(orders, (o) => o.status);        // Record<string, Order[]>
groupByMap(orders, (o) => o.customerId); // Map<number, Order[]> — keys keep their type
sortBy(people, (p) => p.lastName, (p) => p.firstName); // multi-key, original untouched
dedupeBy(items, (i) => i.id);            // first of each id wins
partition([1, 2, 3, 4], (n) => n % 2 === 0); // [[2, 4], [1, 3]]
sumBy(lines, (l) => l.total);            // 42.5
chunk([1, 2, 3, 4, 5], 2);               // [[1, 2], [3, 4], [5]]
```

→ [Full docs](./docs/text-and-collections.md)

### The small print — strings, objects, numbers

The ones you need weekly, typed properly:

```ts
import { truncate, pluralize, initials, pick, omit, get, deepClone, clamp, formatBytes } from "llorcadev-utils";

truncate("una frase muy larga", 9);      // "una…" — word boundary, suffix counted
pluralize(3, "producto");                // "3 productos" — no more "(s)" in UI copy
initials("José Llorca Santana");         // "JL" — avatar initials, accents handled
pick(user, ["id", "name"]);              // typed Pick<>
omit(user, ["secret"]);                  // typed Omit<>, original untouched
get(order, "customer.address.city", "—"); // dotted path, safe fallback, arrays by index
deepClone(state);                        // structuredClone — Dates and Maps survive
clamp(15, 0, 10);                        // 10
formatBytes(1536, "es");                 // "1,5 KB" — storage quotas, uploads, file lists
```

→ [Full docs](./docs/small-print.md)

### Data exchange — CSV and query strings

```ts
import { toCsv, parseCsv, toQueryString, parseQuery } from "llorcadev-utils";

toCsv([{ name: "Ana, la grande", age: 30 }]);
// 'name,age\n"Ana, la grande",30' — quoting and escaping done right (RFC 4180)

parseCsv('name,note\nLuis,"dijo ""hola"""');
// [{ name: "Luis", note: 'dijo "hola"' }] — quoted commas, doubled quotes, CRLF

toQueryString({ q: "camiseta niño", tag: ["new", "sale"], page: 2, filter: undefined });
// "q=camiseta+ni%C3%B1o&tag=new&tag=sale&page=2" — nullish skipped, arrays repeated

parseQuery("?tag=new&tag=sale&page=2"); // { tag: ["new", "sale"], page: "2" }
```

→ [Full docs](./docs/data-exchange.md)

### IDs and typed events — `uid`, `shortId`, `createEmitter`

```ts
import { uid, shortId, createEmitter } from "llorcadev-utils";

uid();     // a v4 UUID from Web Crypto
shortId(); // "kQ3x9Pm2Za" — unbiased (rejection sampling, not a bare %)

const bus = createEmitter<{ paid: [orderId: string, cents: number] }>();
bus.on("paid", (orderId, cents) => { /* both typed — a wrong emit() won't compile */ });
bus.emit("paid", "ord_1", 1999);
```

→ [Full docs](./docs/ids-and-events.md)

### Config and guards — `env`, `isEmail`, `memoize`

```ts
import { requireEnv, envInt, envBool, isEmail, isEmpty, memoize, once } from "llorcadev-utils";

requireEnv("DATABASE_URL");   // throws at boot if missing — not at the first request
envInt("PORT", 3000);         // parses, falls back on garbage
envBool("DEBUG", false);      // "yes" | "1" | "on" count too

isEmail("ana@example.com");   // pragmatic check, documented as such
isEmpty("   ");               // true — and isEmpty(0) is false: 0 is data

const cached = memoize(expensiveFn, { ttlMs: 60_000, maxSize: 500 });
const init = once(connect);   // runs on the first call only
```

→ [Full docs](./docs/config-and-guards.md)

### Errors as values — `Result`, `tryCatch`, `assert`

```ts
import { tryCatch, tryCatchAsync, assertDefined } from "llorcadev-utils";

const parsed = tryCatch(() => JSON.parse(input));
if (parsed.ok) use(parsed.value); // the compiler makes you check first
else showError(parsed.error);

const user = assertDefined(await findUser(id), "user must exist"); // narrows the type, or throws
```

→ [Full docs](./docs/errors-and-versions.md)

### Queues, versions and Intl formatting

```ts
import { createQueue, compareVersions, formatList, formatDate } from "llorcadev-utils";

const queue = createQueue(3);       // a dynamic work queue — mapLimit's open-ended sibling
queue.add(() => saveRecord(r));     // each add() returns its own task's promise
await queue.onIdle();

compareVersions("1.10.0", "1.9.0"); // 1 — numeric, not lexical: "1.10" really is newer
formatList(["Ana", "Luis", "Zoe"], "es"); // "Ana, Luis y Zoe"
formatDate(new Date(2026, 5, 15), "es", "long"); // "15 de junio de 2026"
```

Plus in this wave: `waitFor` (poll a condition with a timeout), `throttle`, case converters (`camelCase`, `kebabCase`, `snakeCase`, `pascalCase`, accents handled), stats (`average`, `median`, `percentile`), and `shuffle` / `sample` / `minBy` / `maxBy`.

→ [Full docs](./docs/queue-and-intl.md)

## Development

```bash
npm install
npm test        # vitest — 105 tests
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

### 1.4.0

- New: errors as values — `Result` with `ok`/`err`/`isOk`/`isErr`, `tryCatch` and `tryCatchAsync` (never rejects), `unwrapOr`, plus `assert` and `assertDefined` with real type narrowing.
- New: `createQueue` — a dynamic async work queue with limited concurrency and `onIdle()`, for work that keeps arriving; and `waitFor`, polling a condition until it holds or the timeout fires.
- New: version comparison that compares numbers, not strings — `parseVersion`, `compareVersions` (prerelease rules included), `isNewerVersion`, `sortVersions`.
- New: Intl shortcuts — `formatList` ("Ana, Luis y Zoe"), `formatDate` with presets, `formatNumber`, `formatCurrency`.
- Added to existing modules: `throttle` (next to `debounce`), case converters (`camelCase`, `pascalCase`, `kebabCase`, `snakeCase`), stats (`average`, `median`, `percentile`), `shuffle` (injectable RNG), `sample`, `minBy`, `maxBy`.
- Tests: 105.

### 1.3.0

- New: CSV done right — `toCsv` with RFC 4180 escaping and `parseCsv` that reads it back (quoted commas, doubled quotes, embedded newlines, CRLF).
- New: query strings — `toQueryString` (skips nullish, repeats arrays) and `parseQuery` (repeated keys become arrays; accepts `?`, full URLs, fragments).
- New: `uid` (UUID v4) and unbiased `shortId` (rejection sampling over Web Crypto), plus `createEmitter` — a tiny event emitter typed by its event map.
- New: environment config without crossed fingers — `getEnv`, `requireEnv` (throws at boot), `envBool`, `envNumber`, `envInt`, with an injectable source for tests.
- New: pragmatic guards — `isEmail`, `isUrl`, `isUuid`, `isEmpty` — and caching: `memoize` (TTL + max size) and `once`.
- Tests: 81.

### 1.2.0

- New: `timeout` (with `TimeoutError`) and `mapLimit` — async mapping with a concurrency limit and preserved order.
- New: business days — `isBusinessDay`, `addBusinessDays`, `businessDaysBetween`, with holiday support — and `timeAgo`, localized relative time on `Intl.RelativeTimeFormat` (Spanish by default).
- New small print: `truncate`, `capitalize`, `initials`, `pluralize` (Spanish plurals for UI copy), `pick`, `omit`, `get` (dotted paths), `deepClone`, `isPlainObject`, `clamp`, `range`, `percent`, `formatBytes`, `formatCompact`, and `sortBy` / `partition` / `sumBy` for collections.
- Tests: 58.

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
