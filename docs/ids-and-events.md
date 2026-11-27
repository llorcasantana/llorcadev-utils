# IDs and typed events

## IDs

```ts
uid();                    // "9b1deb4d-…" — UUID v4 via Web Crypto
shortId();                // "kQ3x9Pm2Za" — 10 chars, alphanumeric
shortId(6);               // shorter
shortId(8, "0123456789"); // custom alphabet — here, a numeric code
```

`shortId` uses rejection sampling: bytes that would skew the distribution are discarded instead of being folded in with a bare `%`, which is the silent bias in most hand-rolled ID generators. Both functions need the Web Crypto API (`globalThis.crypto`), available in Node 19+ and all modern browsers.

## Typed event emitter

```ts
import { createEmitter } from "llorcadev-utils";

const bus = createEmitter<{
  paid: [orderId: string, cents: number];
  failed: [reason: string];
}>();

const off = bus.on("paid", (orderId, cents) => {
  // orderId: string, cents: number — inferred from the event map
});
bus.once("failed", (reason) => showToast(reason));
bus.emit("paid", "ord_1", 1999); // a wrong-typed emit() does not compile
bus.listenerCount("paid");       // 1
off();                           // the function returned by on() unsubscribes
bus.off("paid");                 // or clear an event's listeners entirely
```

`emit` returns whether anyone was listening. Listeners run in subscription order; if one throws, the error propagates and the rest don't run — no swallowed exceptions.

## License

MIT
