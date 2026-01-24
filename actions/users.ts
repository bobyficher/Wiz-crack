"use server";

import { db } from "@/db";
import { users, permissions, shops } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { requireSuperUser } from "@/lib/auth-helpers";

const RESOURCES = ["products", "categories", "customers", "invoices", "billing", "dashboard"];

export async function getShopUsers() {
    const user = await requireSuperUser();
    const shopId = (user as any).shopId;

    const shopUsers = await db
        .select({
            id: users.id,
            email: users.email,
            name: users.name,
            role: users.role,
            createdAt: users.createdAt,
        })
        .from(users)
        .where(eq(users.shopId, shopId));

    return shopUsers;
}

export async function createUser(formData: FormData) {
    const currentUser = await requireSuperUser();
    const shopId = (currentUser as any).shopId;

    // Check user limit
    const [shop] = await db.select().from(shops).where(eq(shops.id, shopId));
    const existingUsers = await db.select().from(users).where(eq(users.shopId, shopId));

    if (existingUsers.length >= shop.userLimit) {
        return { error: `User limit reached (${shop.userLimit} users maximum)` };
    }

    const email = formData.get("email") as string;
    const name = formData.get("name") as string;
    const password = formData.get("password") as string;

    if (!email || !name || !password) {
        return { error: "All fields are required" };
    }

    // Check if email exists
    const existing = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.email, email),
    });

    if (existing) {
        return { error: "Email already exists" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [newUser] = await db.insert(users).values({
        email,
        name,
        hashedPassword,
        shopId,
        role: "user",
    }).returning();

    // Create permissions based on form data
    const permissionsToCreate = RESOURCES.map(resource => ({
        userId: newUser.id,
        resource,
        canAdd: formData.get(`${resource}_canAdd`) === "on",
        canEdit: formData.get(`${resource}_canEdit`) === "on",
        canDelete: formData.get(`${resource}_canDelete`) === "on",
        canView: formData.get(`${resource}_canView`) === "on",
    }));

    await db.insert(permissions).values(permissionsToCreate);

    return { success: true };
}

export async function updateUserPermissions(userId: number, formData: FormData) {
    await requireSuperUser();

    // Delete existing permissions
    await db.delete(permissions).where(eq(permissions.userId, userId));

    // Create new permissions
    const permissionsToCreate = RESOURCES.map(resource => ({
        userId,
        resource,
        canAdd: formData.get(`${resource}_canAdd`) === "on",
        canEdit: formData.get(`${resource}_canEdit`) === "on",
        canDelete: formData.get(`${resource}_canDelete`) === "on",
        canView: formData.get(`${resource}_canView`) === "on",
    }));

    await db.insert(permissions).values(permissionsToCreate);

    return { success: true };
}

export async function deleteUser(userId: number) {
    await requireSuperUser();

    await db.delete(users).where(eq(users.id, userId));

    return { success: true };
}

export async function getUserPermissions(userId: number) {
    const perms = await db
        .select()
        .from(permissions)
        .where(eq(permissions.userId, userId));

    return perms;
}
