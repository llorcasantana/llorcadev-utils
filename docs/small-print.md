# The small print — strings, objects, numbers

## Strings

```ts
truncate("una frase muy larga", 9);       // "una…" — cuts on a word boundary, suffix included in the count
truncate("sin espacios aquí", 6, "...");  // "sin..."
capitalize("hola");                       // "Hola"
initials("José Llorca Santana");          // "JL" — max 2 by default, accents stripped
pluralize(1, "producto");                 // "1 producto"
pluralize(3, "producto");                 // "3 productos"
pluralize(2, "mes", "meses");             // explicit plural when the simple rule isn't enough
```

`pluralize`'s built-in rule is the simple Spanish one (vowel → `+s`, consonant → `+es`). For irregular plurals, pass the plural form.

## Objects

```ts
pick(user, ["id", "name"]);        // Pick<User, "id" | "name">
omit(user, ["secret"]);            // Omit<User, "secret"> — original untouched
get(order, "customer.address.city", "—");  // dotted path; numbers index arrays: "items.0.name"
deepClone(state);                  // structuredClone: Date, Map and Set survive (JSON clone loses them)
isPlainObject(value);              // true only for {} / Object.create(null)
```

## Numbers

```ts
clamp(15, 0, 10);                  // 10
range(0, 5);                       // [0, 1, 2, 3, 4]
range(5, 0, -2);                   // [5, 3, 1]
percent(25, 200);                  // 12.5 — and percent(x, 0) is 0, not NaN
formatBytes(1536);                 // "1.5 KB" (base 1024)
formatBytes(1536, "es");           // "1,5 KB"
formatCompact(12500, "es");        // "12,5 mil"
```

## License

MIT
