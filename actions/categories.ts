"use server";

import { db } from "@/db";
import { categories } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, ilike, or, and } from "drizzle-orm";
import { requireAuth, checkPermission } from "@/lib/auth-helpers";

export async function getCategories(query?: string) {
    const user = await requireAuth();
    const shopId = (user as any).shopId;

    if (!shopId) {
        throw new Error("Shop ID not found. Please log out and log back in.");
    }

    if (query) {
        return await db
            .select()
            .from(categories)
            .where(
                and(
                    eq(categories.shopId, shopId),
                    or(
                        ilike(categories.name, `%${query}%`),
                        ilike(categories.description, `%${query}%`)
                    )
                )
            )
            .orderBy(categories.createdAt);
    }
    const data = await db
        .select()
        .from(categories)
        .where(eq(categories.shopId, shopId))
        .orderBy(categories.createdAt);
    return data;
}

export async function createCategory(formData: FormData) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "categories", "add");

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name) {
        throw new Error("Name is required");
    }

    await db.insert(categories).values({
        name,
        description,
        shopId,
    });

    revalidatePath("/categories");
}

export async function updateCategory(id: number, formData: FormData) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "categories", "edit");

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name) {
        throw new Error("Name is required");
    }

    await db
        .update(categories)
        .set({
            name,
            description,
        })
        .where(and(eq(categories.id, id), eq(categories.shopId, shopId)));

    revalidatePath("/categories");
}

export async function deleteCategory(id: number) {
    const user = await requireAuth();
    const userId = (user as any).id;
    const shopId = (user as any).shopId;

    await checkPermission(userId, "categories", "delete");

    await db.delete(categories).where(and(eq(categories.id, id), eq(categories.shopId, shopId)));
    revalidatePath("/categories");
}
