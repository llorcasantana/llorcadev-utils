# Money — exact arithmetic in cents

JavaScript has no decimal type, so `0.1 + 0.2 === 0.30000000000000004`. The reliable pattern is to store **integer minor units** (cents) and format only for display. This module does that, makes currency mixing a runtime error, and splits amounts without ever losing a cent.

## Creating amounts

```ts
import { money, fromCents } from "llorcadev-utils";

money("19.99");            // { cents: 1999, currency: "USD" }
money("19.99", "EUR");     // { cents: 1999, currency: "EUR" }
fromCents(1999, "USD");    // same, from integer cents
```

Parse from **strings**: a number is accepted, but it has already passed through binary floating point before it reaches you. Currency exponents follow ISO 4217: JPY/KRW have 0 decimals, KWD/BHD have 3, most others 2. `currencyExponent("JPY") // 0`.

## Arithmetic

```ts
addMoney(a, b);       // throws if currencies differ
subtractMoney(a, b);
sumMoney(list, "USD");
compareMoney(a, b);   // -1 | 0 | 1
isZeroMoney(m); isNegativeMoney(m);
multiplyMoney(m, 0.07);                    // tax, rounding "half-up" by default
multiplyMoney(m, 0.5, "half-even");        // or "down" | "up" — rounding is always explicit
```

## Splitting — the interesting part

```ts
splitMoney(money("100.00"), 3);
// [33.34, 33.33, 33.33] — the parts always sum to exactly the total

splitMoney(money("10.00"), [1, 3]);
// [2.50, 7.50] — proportional to weights, same guarantee
```

The remainder is distributed one cent at a time to the parts with the largest fractional share (largest remainder method).

## Formatting

```ts
formatMoney(money("19.99"), "en-US"); // "$19.99"
formatMoney(money("500", "JPY"), "en-US"); // "¥500"
```

Uses `Intl.NumberFormat` with the currency's own exponent.

## License

MIT
