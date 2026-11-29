# Queues, waiting, and Intl formatting

## createQueue

For work that keeps arriving — imports, batch sends, sync jobs. `mapLimit` is for a closed list; a queue is for an open stream.

```ts
const queue = createQueue(3);           // max 3 tasks at once
const saved = queue.add(() => save(r)); // resolves/rejects with THIS task's outcome
queue.size();                           // waiting
queue.running();                        // in flight
await queue.onIdle();                   // everything done
```

A task's failure rejects only its own `add()` promise; the queue keeps processing the rest.

## waitFor and throttle

```ts
await waitFor(() => serverIsUp(), { timeoutMs: 10_000, intervalMs: 200 });
// throws TimeoutError if it never becomes true; condition may be async

const onScroll = throttle(update, 100); // leading + trailing by default
const autosave = throttle(save, 1000, { leading: false });
```

`debounce` waits until you stop; `throttle` lets one call through per interval. Different tools.

## Intl formatting

```ts
formatList(["Ana", "Luis", "Zoe"], "es");        // "Ana, Luis y Zoe"
formatList(["Ana", "Luis", "Zoe"], "en-US");     // "Ana, Luis, and Zoe"
formatDate(new Date(2026, 5, 15), "es", "long"); // "15 de junio de 2026"
formatDate(date, "en-US", "dateTime");           // "Jun 15, 2026, 12:00 PM" (shape by locale)
formatNumber(12345.5, "es");                     // "12.345,5"
formatNumber(0.25, "en-US", { style: "percent" }); // "25%"
formatCurrency(19.99, "USD", "en-US");           // "$19.99"
```

For money with type discipline (integer cents, no currency mixing), use the `money` module instead of `formatCurrency`.

## License

MIT
