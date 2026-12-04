// A config shaped like a real site's: a library of blocks that several
// versioned, localized collections all accept. Nothing exotic, just enough of
// it. BLOCKS and COLLECTIONS scale the number of tables.
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";

const BLOCKS = Number(process.env.BLOCKS ?? 40);
const COLLECTIONS = Number(process.env.COLLECTIONS ?? 4);

const blocks = Array.from({ length: BLOCKS }, (_, i) => ({
  slug: `block${i}`,
  fields: [
    { name: "heading", type: "text", localized: true },
    { name: "intro", type: "textarea", localized: true },
    { name: "look", type: "select", options: ["light", "dark", "accent"] },
    { name: "page", type: "relationship", relationTo: "pages" },
    {
      name: "items",
      type: "array",
      fields: [
        { name: "label", type: "text", localized: true },
        { name: "link", type: "relationship", relationTo: "pages" },
      ],
    },
  ],
}));

const collections = Array.from({ length: COLLECTIONS }, (_, i) => ({
  slug: i === 0 ? "pages" : `entries${i}`,
  versions: { drafts: true },
  fields: [
    { name: "title", type: "text", localized: true },
    { name: "layout", type: "blocks", blocks },
  ],
}));

export default buildConfig({
  secret: "repro-only-not-a-secret",
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
  }),
  localization: { locales: ["en", "fr"], defaultLocale: "en" },
  collections,
  telemetry: false,
});
