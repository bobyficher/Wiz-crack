
import "dotenv/config";
import { db } from "@/db";
import { shops, users, permissions } from "@/db/schema";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";

async function seed() {
    console.log("🌱 Starting database seed...");

    try {
        // 1. Create Default Shop
        const existingShop = await db.select().from(shops).limit(1);
        let shopId: number;

        if (existingShop.length === 0) {
            console.log("Creating default shop...");
            const [newShop] = await db.insert(shops).values({
                name: "My Shop",
                userLimit: 5,
            }).returning();
            shopId = newShop.id;
        } else {
            console.log("Shop already exists.");
            shopId = existingShop[0].id;
        }

        // 2. Create Super User
        const adminEmail = "admin@example.com";
        const existingUser = await db.select().from(users).where(eq(users.email, adminEmail)).limit(1);

        if (existingUser.length === 0) {
            console.log("Creating super user (admin@example.com)...");
            const hashedPassword = await hash("password123", 10);

            const [newUser] = await db.insert(users).values({
                email: adminEmail,
                hashedPassword: hashedPassword,
                name: "Super Admin",
                role: "super_user",
                shopId: shopId,
            }).returning();

            // 3. Assign Permissions
            console.log("Assigning permissions...");

            const resources = ["categories", "products", "customers", "brands", "invoices", "billing", "dashboard", "users"];

            for (const res of resources) {
                await db.insert(permissions).values({
                    userId: newUser.id,
                    resource: res,
                    canAdd: true,
                    canEdit: true,
                    canDelete: true,
                    canView: true,
                });
            }

        } else {
            console.log("Super user already exists.");
        }

        console.log("✅ Seeding complete!");
        console.log("👉 Login with: admin@example.com / password123");
        process.exit(0);

    } catch (error) {
        console.error("❌ Seeding failed:", error);
        process.exit(1);
    }
}

seed();
