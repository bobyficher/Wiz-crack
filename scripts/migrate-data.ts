"use server";

import { db } from "@/db";
import { shops, categories, brands, products, customers, invoices } from "@/db/schema";
import { sql } from "drizzle-orm";

export async function migrateExistingDataToDefaultShop() {
    console.log("Starting data migration...");

    // Create default shop
    const defaultShop = await db.insert(shops).values({
        name: "Default Shop",
        userLimit: 5,
    }).returning();

    const defaultShopId = defaultShop[0].id;
    console.log(`Created default shop with ID: ${defaultShopId}`);

    // Update all existing records to assign them to the default shop
    await db.execute(sql`UPDATE categories SET shop_id = ${defaultShopId} WHERE shop_id IS NULL`);
    await db.execute(sql`UPDATE brands SET shop_id = ${defaultShopId} WHERE shop_id IS NULL`);
    await db.execute(sql`UPDATE products SET shop_id = ${defaultShopId} WHERE shop_id IS NULL`);
    await db.execute(sql`UPDATE customers SET shop_id = ${defaultShopId} WHERE shop_id IS NULL`);
    await db.execute(sql`UPDATE invoices SET shop_id = ${defaultShopId} WHERE shop_id IS NULL`);

    console.log("Data migration complete!");
    return { success: true, defaultShopId };
}

// Run this script once
migrateExistingDataToDefaultShop().then((result) => {
    console.log("Migration result:", result);
    process.exit(0);
}).catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
});
