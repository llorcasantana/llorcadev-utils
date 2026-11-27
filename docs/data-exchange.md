# Data exchange — CSV and query strings

## CSV

```ts
import { toCsv, parseCsv } from "llorcadev-utils";

toCsv(rows);                                        // header from the first row's keys
toCsv(rows, { columns: ["id", "name"] });           // choose and order columns
toCsv(rows, { delimiter: ";" });                    // what Excel expects in Spanish locales
toCsv(rows, { header: false });

parseCsv(text);                                     // first row becomes the keys
parseCsv(text, { delimiter: ";" });
```

Rules that are handled for you: fields containing the delimiter, quotes or newlines are quoted; inner quotes are doubled (`dijo ""hola""`); CRLF is normalized; a trailing newline doesn't invent an empty row. Values always come back as **strings** — CSV has no types, and guessing them would corrupt things like leading-zero codes.

Dates in `toCsv` serialize as ISO strings; `null`/`undefined` become empty cells.

## Query strings

```ts
toQueryString({ q: "camiseta niño", page: 2, tag: ["new", "sale"], f: undefined });
// "q=camiseta+ni%C3%B1o&page=2&tag=new&tag=sale"

parseQuery("?tag=new&tag=sale&page=2");
// { tag: ["new", "sale"], page: "2" }

parseQuery("https://shop.test/list?sort=price#top");
// { sort: "price" } — full URLs and fragments are fine
```

`toQueryString` skips `null`/`undefined` (including inside arrays) and repeats the key for arrays. `parseQuery` returns a key once as a string, repeated as an array of strings. Numbers and booleans are stringified on the way out and stay strings on the way in — convert them at the reader, where you know the schema.

## License

MIT
