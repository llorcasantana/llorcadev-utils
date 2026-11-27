# Async control — timeout and mapLimit

## `timeout(promise, ms, message?)`

Rejects with `TimeoutError` if the promise doesn't settle in time. The underlying operation is **not** cancelled — JavaScript can't cancel someone else's promise — you just stop waiting for it.

```ts
import { timeout, TimeoutError } from "llorcadev-utils";

try {
  const data = await timeout(fetchJson(url), 3000);
} catch (error) {
  if (error instanceof TimeoutError) showSlowNetworkNotice();
}
```

## `mapLimit(items, limit, fn)`

`Promise.all(items.map(fn))` with a concurrency cap. Results keep input order even when tasks finish out of order. The first rejection rejects the whole call.

```ts
// 500 images, 4 at a time — not 500 connections, not one by one either
const thumbs = await mapLimit(files, 4, (file) => makeThumb(file));
```

## License

MIT
