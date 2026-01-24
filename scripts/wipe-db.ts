
import postgres from "postgres";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL!;

if (!connectionString) {
    console.error("DATABASE_URL is missing");
    process.exit(1);
}

const sql = postgres(connectionString);

async function wipe() {
    console.log("⚠️ Wiping database...");

    // Drop all tables with Cascade to handle FKs
    await sql`DROP TABLE IF EXISTS "invoice_items" CASCADE`;
    await sql`DROP TABLE IF EXISTS "invoices" CASCADE`;
    await sql`DROP TABLE IF EXISTS "products" CASCADE`;
    await sql`DROP TABLE IF EXISTS "customers" CASCADE`;
    await sql`DROP TABLE IF EXISTS "brands" CASCADE`;
    await sql`DROP TABLE IF EXISTS "categories" CASCADE`;
    await sql`DROP TABLE IF EXISTS "users" CASCADE`;
    await sql`DROP TABLE IF EXISTS "shops" CASCADE`;
    await sql`DROP TABLE IF EXISTS "permissions" CASCADE`;

    // Drop drizzle migrations table/schema
    await sql`DROP SCHEMA IF EXISTS "drizzle" CASCADE`;

    console.log("✅ Database wiped successfully.");
    process.exit(0);
}

wipe().catch((err) => {
    console.error("❌ Wipe failed:", err);
    process.exit(1);
});
