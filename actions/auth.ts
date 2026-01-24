"use server";

import { db } from "@/db";
import { shops, users, permissions } from "@/db/schema";
import bcrypt from "bcryptjs";
import { signIn } from "@/auth";
import { redirect } from "next/navigation";

const RESOURCES = ["products", "categories", "customers", "invoices", "billing", "dashboard"];

export async function signupAction(formData: FormData) {
    const shopName = formData.get("shopName") as string;
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!shopName || !name || !email || !password) {
        return { error: "All fields are required" };
    }

    // Check if email already exists
    const existingUser = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.email, email),
    });

    if (existingUser) {
        return { error: "Email already exists" };
    }

    // Create shop
    const [shop] = await db.insert(shops).values({
        name: shopName,
        userLimit: 5,
    }).returning();

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create super user
    const [user] = await db.insert(users).values({
        email,
        name,
        hashedPassword,
        shopId: shop.id,
        role: "super_user",
    }).returning();

    // Create full permissions for super user (for all resources)
    const permissionsToCreate = RESOURCES.map(resource => ({
        userId: user.id,
        resource,
        canAdd: true,
        canEdit: true,
        canDelete: true,
        canView: true,
    }));

    await db.insert(permissions).values(permissionsToCreate);

    // Assign all existing data with NULL shopId to this new shop
    await db.execute(`UPDATE categories SET shop_id = ${shop.id} WHERE shop_id IS NULL`);
    await db.execute(`UPDATE brands SET shop_id = ${shop.id} WHERE shop_id IS NULL`);
    await db.execute(`UPDATE products SET shop_id = ${shop.id} WHERE shop_id IS NULL`);
    await db.execute(`UPDATE customers SET shop_id = ${shop.id} WHERE shop_id IS NULL`);
    await db.execute(`UPDATE invoices SET shop_id = ${shop.id} WHERE shop_id IS NULL`);

    // Sign in the user
    await signIn("credentials", {
        email,
        password,
        redirect: false,
    });

    redirect("/");
}
