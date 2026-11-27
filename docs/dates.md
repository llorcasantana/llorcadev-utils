# Dates — business days and relative time

Business-day logic works on the **local calendar** of the dates you pass. Holidays can be `"YYYY-MM-DD"` strings or `Date`s.

## Business days

```ts
import { isBusinessDay, addBusinessDays, businessDaysBetween } from "llorcadev-utils";

isBusinessDay(new Date(2026, 0, 2));                    // true (Friday)
isBusinessDay(new Date(2026, 0, 3));                    // false (Saturday)
isBusinessDay(new Date(2026, 0, 1), ["2026-01-01"]);    // false (holiday)

addBusinessDays(new Date(2026, 0, 2), 1);               // → Mon Jan 5
addBusinessDays(new Date(2026, 0, 2), 1, ["2026-01-05"]); // → Tue Jan 6
addBusinessDays(date, -3);                              // negative walks backwards

businessDaysBetween(friday, nextFriday);                // 5
businessDaysBetween(a, b);                              // negative if b < a; start day not counted
```

Delivery promises, SLA counters and "ships in 3 business days" copy are the usual consumers.

## Relative time

```ts
timeAgo(new Date(Date.now() - 3 * 3600_000));        // "hace 3 horas"
timeAgo(new Date(Date.now() - 3 * 3600_000), "en");  // "3 hours ago"
timeAgo(tomorrowPlusOne);                            // "pasado mañana" — Intl's own special forms
```

Built on `Intl.RelativeTimeFormat` with `numeric: "auto"`, Spanish by default. A third argument overrides "now", which is how you test it.

## License

MIT
