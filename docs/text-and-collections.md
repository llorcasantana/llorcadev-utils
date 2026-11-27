# Slugify and collections

## `slugify(text, options)`

URL slugs that survive Spanish: accents and `ñ` are transliterated instead of becoming `%C3%B1` or vanishing.

```ts
slugify("Camiseta Niño ¡Oferta!");            // "camiseta-nino-oferta"
slugify("Árbol de Navidad 2026");             // "arbol-de-navidad-2026"
slugify("Hola mundo", { separator: "_" });    // "hola_mundo"
slugify("uno dos tres cuatro", { maxLength: 12 }); // "uno-dos" — cuts on a word boundary
slugify("Hola Mundo", { lowercase: false });  // "Hola-Mundo"
```

## Collections

```ts
import { groupBy, groupByMap, dedupeBy, chunk } from "llorcadev-utils";

groupBy(orders, (o) => o.status);
// { pending: [...], paid: [...] } — keys are strings, as in any Record

groupByMap(orders, (o) => o.customerId);
// Map<number, Order[]> — keys keep their real type

dedupeBy(items, (i) => i.id);
// first occurrence of each id wins, order preserved

chunk([1, 2, 3, 4, 5], 2);
// [[1, 2], [3, 4], [5]]

sortBy(people, (p) => p.lastName, (p) => p.firstName);
// multi-key ascending sort (strings, numbers, Dates), original untouched

partition([1, 2, 3, 4], (n) => n % 2 === 0);
// [[2, 4], [1, 3]] — [pass, fail], order preserved

sumBy(lines, (l) => l.total);
// sum of a numeric projection
```

## License

MIT
