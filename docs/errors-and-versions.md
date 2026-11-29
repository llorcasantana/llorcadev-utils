# Errors as values, and version comparison

## Result

```ts
import { ok, err, tryCatch, tryCatchAsync, unwrapOr } from "llorcadev-utils";

type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

const parsed = tryCatch(() => JSON.parse(input));
if (parsed.ok) use(parsed.value);
else report(parsed.error);

const fetched = await tryCatchAsync(() => fetchJson(url)); // never rejects
const value = unwrapOr(fetched, defaultValue);
```

Non-Error throws (`throw "boom"`) are wrapped into an `Error` with the string as message.

## Assertions

```ts
assert(user, "user is required");            // throws AssertionError, narrows the type
const id = assertDefined(maybeId, "missing id"); // returns the value, defined
```

## Versions

```ts
parseVersion("v1.2");            // { major: 1, minor: 2, patch: 0 } — tolerant parsing
parseVersion("la última");       // null — honest, not a guess
compareVersions("1.10.0", "1.9.0"); // 1 — string comparison would say the opposite
compareVersions("1.0.0-alpha", "1.0.0"); // -1 — prereleases come first
isNewerVersion("1.4.0", "1.3.0");        // true — the "update available" check
sortVersions(["1.10.0", "1.2.0"]);       // ["1.2.0", "1.10.0"]
```

`compareVersions` throws on unparseable input; `parseVersion` is the non-throwing door if you prefer checking yourself.

## License

MIT
