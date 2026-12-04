// Starts Payload the way `next dev` does on a cold start (NODE_ENV is not
// production, so the Postgres adapter pushes the schema) and times it.
// Run it twice: the second start changes nothing and is just as slow.
import { getPayload } from "payload";
import config from "./config.mjs";

if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL, e.g. postgres://postgres:postgres@127.0.0.1:5432/payload_push_repro");
  process.exit(1);
}

const started = performance.now();
const payload = await getPayload({ config });
const seconds = ((performance.now() - started) / 1000).toFixed(1);

const { rows } = await payload.db.pool.query(`
  select
    (select count(*) from pg_tables where schemaname = 'public') as tables,
    (select count(*) from pg_constraint where connamespace = 'public'::regnamespace) as constraints`);

console.error(
  `\nPayload ready in ${seconds} s (${rows[0].tables} tables, ${rows[0].constraints} constraints)`,
);
await payload.destroy();
process.exit(0);
