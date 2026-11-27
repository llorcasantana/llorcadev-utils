# Retry, sleep and debounce

## `retry(fn, options)`

Runs an async function and retries it with exponential backoff and jitter when it fails. Throws the last error when attempts run out.

```ts
import { retry } from "llorcadev-utils";

const data = await retry(() => fetchJson(url), {
  retries: 3,        // total attempts, including the first (default 3)
  baseDelayMs: 200,  // first wait; multiplied by `factor` each time
  maxDelayMs: 5000,  // cap
  factor: 2,
  jitter: true,      // waits land between 50% and 100% of the backoff,
                     // so many clients don't retry at the same instant
  shouldRetry: (error, attempt) => !(error instanceof FatalError),
  onRetry: (error, attempt, delayMs) => log("retry", attempt, delayMs),
});
```

## `sleep(ms)`

```ts
await sleep(500);
```

## `debounce(fn, waitMs)`

Typed debounce. Only the last call within the window runs; `.cancel()` drops a pending call.

```ts
const onSearch = debounce((q: string) => search(q), 300);
onSearch("a"); onSearch("ab"); // only "ab" is searched
onSearch.cancel();
```

## License

MIT
