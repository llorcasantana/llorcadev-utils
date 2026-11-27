# Intervals — overlaps, merging and free slots

Time-interval algebra for booking, calendar and availability features. Intervals are **half-open** `[start, end)`: one ending at 10:00 and another starting at 10:00 do not overlap. Ends accept `Date` objects or millisecond timestamps; results are normalized `{ start, end }` timestamps. An interval with `end <= start` throws.

## Overlap

```ts
import { overlaps, overlapMs } from "llorcadev-utils";

overlaps({ start: h(9), end: h(11) }, { start: h(10), end: h(12) }); // true
overlaps({ start: h(9), end: h(10) }, { start: h(10), end: h(11) }); // false
overlapMs(a, b); // how many ms they share (0 when they don't)
```

## Merging

```ts
mergeIntervals([
  { start: h(11), end: h(12) },
  { start: h(9), end: h(10) },
  { start: h(10), end: h(11) },
]);
// → [{ start: 9:00, end: 12:00 }] — sorted, disjoint, input not mutated
```

## Free slots

```ts
findFreeSlots(busy, windowStart, windowEnd);
// → the gaps inside the window

findFreeSlots(busy, windowStart, windowEnd, 30 * 60_000);
// → only gaps of at least 30 minutes

isFree(busy, start, end); // does this candidate fit?
```

Busy blocks are clipped to the window, so a block that started yesterday and ends mid-morning is handled correctly.

## License

MIT
