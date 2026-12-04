# Payload dev schema push: slow on every cold start

With `@payloadcms/db-postgres` in development, every cold start runs the schema
push. Before pushing, drizzle-kit 0.31.7 reads the live database schema with
several queries per table, one of which joins `information_schema` views whose
cost grows with the total number of constraints. The read grows much faster
than the schema does, and it runs even when nothing changed, because Payload's
"schema unchanged" check (#10155) only lives in memory.

`config.mjs` is an ordinary shape: a library of blocks (a localized text, a
select, a relationship, an array) accepted by a few versioned, localized
collections. `repro.mjs` starts Payload with `getPayload` the way `next dev`
does on a cold start and prints how long it took.

## Run

```sh
pnpm install
export DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/payload_push_repro
pnpm repro   # first start: creates the database and pushes (fast, it is empty)
pnpm repro   # second start: nothing changed, still reads the whole schema
```

`BLOCKS` (default 40) and `COLLECTIONS` (default 4) scale the schema. Use a new
database name for each size.

## Results

Second start (unchanged schema), Payload 3.94.2, Postgres 17 on localhost,
Apple Silicon:

| `BLOCKS` | tables | constraints | ready in |
| --- | --- | --- | --- |
| 10 | 344 | 845 | 3.5 s |
| 20 | 664 | 1,645 | 12.7 s |
| 40 | 1,304 | 3,245 | 44.9 s |

Doubling the schema roughly quadruples the start. The 40-block run printed 345
`[⣷] Pulling schema from database...` lines, since the spinner writes each
frame on a new line when output is not a terminal:

```sh
pnpm repro 2>&1 | cat
```
