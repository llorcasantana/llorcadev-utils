# Config and guards

## Environment variables

```ts
import { getEnv, requireEnv, envBool, envNumber, envInt } from "llorcadev-utils";

getEnv("FRONT_URL", "http://localhost:3000"); // fallback when missing OR empty
requireEnv("DATABASE_URL");                   // throws at boot, naming the variable
envBool("DEBUG", false);                      // true/1/yes/on — false/0/no/off
envNumber("TAX_RATE", 0);                     // garbage → fallback, never NaN
envInt("PORT", 3000);                         // "0.5" is not an int → fallback
```

Every reader takes an optional source object as its last argument — in production it defaults to `process.env`; in tests you pass a plain object. `requireEnv` exists because a missing API key should break startup, not the first request an hour later.

## Guards

```ts
isEmail("ana@example.com");  // true — pragmatic check, NOT full RFC validation
isUrl("https://x.test/a");   // true — http/https by default, protocols configurable
isUuid(uid());               // true
isEmpty("   ");              // true
isEmpty([]);                 // true
isEmpty(0);                  // false — 0 and false are data, not emptiness
```

These are the loose checks that show up in every project, written once and documented honestly. For schema validation, use a real validator.

## Caching

```ts
const cached = memoize(expensive, { ttlMs: 60_000, maxSize: 500, keyFn });
cached(1, 2);   // computes
cached(1, 2);   // cache hit
cached.clear(); cached.size();

const init = once(connect);
init(); init(); // connect ran exactly once; both calls return its result
```

`memoize` caches synchronous functions, keyed by `JSON.stringify(args)` unless you pass a `keyFn`. TTL is checked on read; when `maxSize` is exceeded, the oldest entry leaves first.

## License

MIT
